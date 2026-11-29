import Matter, { Pair, IEventCollision } from "matter-js";
import { ShapesFactory } from "./ShapesFactory";
import { BoxOptions, ShapeTypes, ShapeBase, decordateWithTextProps } from "./models/boxOptions";
import deps from "./Deps";
import shapeOptions from "./Shapes/shapeOptions";
import { Box } from "./Shapes/Box";
import { TypographyDisplay } from "./TypographyDisplay";
import { CollisionHandler } from "./CollisionHandler";
import { stores } from "../stores";
import { AppModes } from "./models/appMode";
import { semanticEngine } from "../services/semanticEngine";
import { takeNextWord } from "../services/nextUp";
import { colorHintPainter } from "../services/colorHints";
import { boardLayout, boardZoom, layoutNeed } from "../physics/boardZoom";
import { canDrop, DropState, LETTER_DROPS } from "../game/letterDrops";
import { selectWordForAnalogy, startWordBoard, takeBoardTransfer } from "../services/playground";
import { focusTargets, LetterSnapshot, WordProbe, WordWorld } from "./wordWorld";
import { moleculesToRestore } from "../space/handoff";
import { isWordView } from "../stores/MenuStore";
import { SemanticPhysics } from "./SemanticPhysics";
import { SemanticOverlay } from "./SemanticOverlay";
import { insideKeepOut } from "../physics/orbitalForces";
import { palettes } from "../theme/palette";
import { logger } from "../utils/logger";

export enum EventClickType {
    CREATE_LETTER_BOX, DRAG_BOX, SELECT_LETTER
}


export class CustomWorld implements WordWorld {
    readonly dimension = "2d" as const
    static readonly initialWordCount = 8
    static readonly maxSpawnsPerFrame = 2
    static readonly focusMs = 2800
    shapesFac: ShapesFactory;
    collisionHandler: CollisionHandler;
    typographyDisplay: TypographyDisplay;
    semanticPhysics: SemanticPhysics;
    semanticOverlay: SemanticOverlay;
    runner: Matter.Runner | undefined;
    //TODO Move to interaction store
    clickType: EventClickType = EventClickType.CREATE_LETTER_BOX
    constructor() {
        let Engine = Matter.Engine

        // create an engine
        deps.engine = Engine.create();
        deps.world = deps.engine.world

        //test bounds
        deps.world.bounds = deps.world.bounds || {
            min: { x: 0, y: 0 },
            max: { x: deps.browserInfo.width, y: deps.browserInfo.height }
        };
        deps.world.bounds.min.x = 0
        deps.world.bounds.min.y = 0
        deps.world.bounds.max.x = deps.browserInfo.width
        deps.world.bounds.max.y = deps.browserInfo.height

        // create a shapes factory
        this.shapesFac = new ShapesFactory()
        // Start at the screen's zoom, so the first words on a phone spawn small instead of shrinking later.
        this.shapesFac.zoom = boardZoom(deps.browserInfo.width, deps.browserInfo.height, [], stores.gameStore.wordSize)
        // Letters mode fetches its dictionary on open, so the first letters dropped can already merge.
        this.collisionHandler = new CollisionHandler(this.shapesFac, stores.menuStore.view === "sandbox")

        //create a class that applies text to the canvas
        this.typographyDisplay = new TypographyDisplay(this.shapesFac)

        //TODO Refactor into event handler
        //bind sleep event end
        // Matter.Events.on(this.body, "sleepEnd", this.sleepEndHandler)
        const { engine } = deps
        Matter.Events.on(
            engine,
            'collisionStart',
            (event: IEventCollision<Matter.Engine>) => {
                // console.log(event)
                let pairs: Pair[] = event.pairs;
                pairs.forEach((pair: Pair) => {
                    this.collisionHandler.handleCollision(pair)
                })
            });

        this.semanticPhysics = new SemanticPhysics(this.shapesFac, engine!)
        this.semanticOverlay = new SemanticOverlay(this.semanticPhysics, this.shapesFac)
        deps.pendingWordSpawns = []
        deps.activeWorld = this
        const { view } = stores.menuStore
        if (isWordView(view)) {
            // A 3D world of the same view hands over its whole board; another view (letters, Discovery,
            // Guess) carries its words over. Both keep their on-screen positions.
            const transfer = takeBoardTransfer(view)
            if (transfer?.kind === "continue") {
                transfer.queue.forEach(request => deps.pendingWordSpawns.push(request))
                this.pendingMolecules = transfer.molecules ?? []
            }
            stores.menuStore.clearWordSelection()
            // StrictMode mounts twice; only the world whose engine is still live may seed words.
            semanticEngine.start()
                .then(() => {
                    if (deps.engine !== engine || transfer?.kind === "continue") return
                    startWordBoard(stores, transfer?.words ?? [], CustomWorld.initialWordCount)
                })
                .catch(() => { /* status surfaced by bootSemanticPlayground */ })
        }

        if (view === "sandbox" && deps.pendingRestore?.view === "sandbox") {
            deps.lettersBoard = deps.pendingRestore.letters
            deps.pendingRestore = undefined
        }
        if (view === "sandbox" && deps.lettersBoard) {
            // Back in letters mode: the board as it was left. Restored boxes rest in contact, so hold
            // merges for a moment; otherwise they would merge into something the player never made.
            deps.lettersBoard.forEach(snapshot => this.shapesFac.restoreLetterBox(snapshot))
            deps.lettersBoard = undefined
            this.collisionHandler.quietUntil = performance.now() + 1000
        }

        // run the engine; the runner is stopped in WorldContainer.destroy()
        this.runner = Matter.Runner.run(deps.engine)
    }
    // setMouseMoveCoordinates = (x: number, y: number) => {
    //     this.mouseX
    // }
    /** `slop` widens every word's hit box (px): fingers are less precise than a mouse pointer. */
    catogorizeClickType = (x: number, y: number, slop: number = 0) => {
        const { mode, view } = stores.menuStore!

        let clickedOnWordBox = false
        if (isWordView(view)) {
            const box = this.shapesFac.boxes.find(b => b.embedding !== undefined && this.checkLocationIsInBox(b, x, y, slop))
            if (box) clickedOnWordBox = selectWordForAnalogy(stores, box.matterId, box.text)
        }

        let clickedOnPreviewBox = false
        this.shapesFac.previewBoxes.forEach((box: Box) => {
            if (this.checkLocationIsInBox(box, x, y)) {
                this.shapesFac.setLetterBasedOnXy(box.text)
                clickedOnPreviewBox = true
            }
        })
        if (mode === AppModes.MOVE) {
            // Grab one word: the one whose centre is nearest the pointer. Freezing every word under it
            // (the old loop) left all but the last frozen; grabbing a frozen word again saved its infinite
            // static mass as its "original", and releasing it gave a moving body infinite mass, whose NaN
            // spread through the forces to every word (owner: "everything jumps off the screen").
            const hits = this.shapesFac.boxes.filter(box => box.body && !box.body.isStatic && this.checkLocationIsInBox(box, x, y, slop))
            const nearest = hits.sort((a, b) => Math.hypot(a.body!.position.x - x, a.body!.position.y - y) - Math.hypot(b.body!.position.x - x, b.body!.position.y - y))[0]
            if (nearest) {
                deps.boxLastClicked = nearest
                Matter.Body.setStatic(nearest.body!, true)
            }
        }
        if (clickedOnPreviewBox || clickedOnWordBox) {
            this.clickType = EventClickType.SELECT_LETTER
        } else {
            this.clickType = EventClickType.CREATE_LETTER_BOX
        }
    }
    /** Word boxes with canvas positions (hand-off, devtools, e2e). */
    wordProbes = (): WordProbe[] => {
        return this.shapesFac.boxes
            .filter(b => b.embedding !== undefined && b.body)
            .map(b => ({ text: b.text, x: b.body!.position.x, y: b.body!.position.y, position: [b.body!.position.x, b.body!.position.y], color: b.baseColor ?? b.color }))
    }
    /**
     * Safety net: a word whose physics went non-finite (position, velocity, or mass) is removed and dropped
     * back in at an open spot, before its NaN can spread through the forces to the whole board.
     */
    healBrokenBodies = () => {
        const broken = this.shapesFac.boxes.filter(b => b.body && b.embedding !== undefined
            && ![b.body.position.x, b.body.position.y, b.body.velocity.x, b.body.velocity.y].every(Number.isFinite)
            || (b.body && !b.body.isStatic && !(Number.isFinite(b.body.mass) && b.body.mass > 0)))
        broken.forEach(b => {
            if (deps.boxLastClicked === b) deps.boxLastClicked = undefined
            this.collisionHandler.removeBody(b.body!, false, b.matterId)
            if (b.embedding !== undefined) deps.pendingWordSpawns.push({ word: b.text, color: b.baseColor ?? b.color })
        })
    }
    /**
     * Word views keep every word on the board (Task 4.5.16): a word squeezed past the edge (a crowded hand-off
     * from 3D on a phone pushed one through the floor) goes back inside at rest, before Box.show would delete
     * it as out of bounds. Letters mode keeps the original game's rule: a letter that falls off is gone.
     */
    keepWordsOnBoard = () => {
        const { width, height } = deps.browserInfo
        for (const box of this.shapesFac.boxes) {
            const body = box.body
            if (!body || box.embedding === undefined || box.previewBox) continue
            const { x, y } = body.position
            if (x >= 0 && x <= width && y >= 0 && y <= height) continue
            const { w, h } = box.boxOptions
            Matter.Body.setPosition(body, {
                x: Math.min(Math.max(x, w / 2), Math.max(w / 2, width - w / 2)),
                y: Math.min(Math.max(y, h / 2), Math.max(h / 2, height - h / 2)),
            })
            Matter.Body.setVelocity(body, { x: 0, y: 0 })
            logger.warn(`Kept "${box.text}" on the board (it was pushed past the edge at ${Math.round(x)}, ${Math.round(y)})`)
        }
    }
    private zoomSize = stores.gameStore.wordSize
    /** Zoom out on phones and crowded boards (Task 5.7.0); rechecked twice a second, applied in 0.05 steps. */
    updateZoom = () => {
        const { p } = deps
        // Twice a second, or right away when the player changes the word size.
        if (!p || (p.frameCount % 30 !== 0 && this.zoomSize === stores.gameStore.wordSize)) return
        this.zoomSize = stores.gameStore.wordSize
        const { width, height } = deps.browserInfo
        const areas = this.shapesFac.boxes.filter(b => b.baseSize && b.body).map(b => b.baseSize!.w * b.baseSize!.h)
        // Hint mode: zoom out so the layout has room to push and repel (Task 5.7.4), not only to fit the boxes.
        const physics = this.semanticPhysics
        const hint = stores.gameStore.hintMode && semanticEngine.isReady && this.spacingZoom
        // Lengths at full share (the tuning in use is already scaled by the current share).
        const current = physics.tuning(width, height)
        const separation = hint ? current.separation / physics.lengthScale : 0
        const words = this.shapesFac.boxes.filter(b => b.embedding !== undefined && b.body).length
        const need = hint ? layoutNeed(words, separation) : 0
        const layout = boardLayout(width, height, areas, stores.gameStore.wordSize, need, separation)
        physics.lengthScale = layout.lengths
        this.shapesFac.applyZoom(layout.zoom)
    }
    /** Dev and research A/B: false keeps the old zoom (boxes only) to compare against. */
    spacingZoom = true
    /** Color hint mode (Feature 5.17): paint word boxes by meaning (molecules share a hue), or restore their own colors. */
    applyColorHints = () => {
        const boxes = this.shapesFac.boxes.filter(b => b.embedding !== undefined && b.body)
        if (!stores.gameStore.colorHints) {
            boxes.forEach(b => { if (b.baseColor) { b.setColor(b.baseColor); b.baseColor = undefined } })
            return
        }
        const byId = new Map(boxes.map(b => [b.body!.id, b.text]))
        const molecules = this.semanticPhysics.molecules.all()
            .map(m => [...m.offsets.keys()].map(id => byId.get(id)).filter((w): w is string => w !== undefined))
        const colors = colorHintPainter.colorsFor(boxes.map(b => b.text), molecules)
        boxes.forEach(b => {
            const color = colors.get(b.text)
            if (!color || color === b.color) return
            if (!b.baseColor) b.baseColor = b.color
            b.setColor(color)
        })
    }
    /** Letters mode: replaces the board with saved boxes (merges pause briefly, as on return). */
    replaceLetterBoard = (snapshots: readonly LetterSnapshot[]) => {
        this.shapesFac.boxes.filter(b => b.body).forEach(b => this.collisionHandler.removeBody(b.body!, false, b.matterId))
        snapshots.forEach(snapshot => this.shapesFac.restoreLetterBox(snapshot))
        this.collisionHandler.quietUntil = performance.now() + 1000
    }
    /** Letters mode: every box with its body state, captured when the view changes (Feature 2.14). */
    letterSnapshot = (): LetterSnapshot[] => {
        return this.shapesFac.boxes
            .filter(b => b.body)
            .map(b => ({
                text: b.text, x: b.body!.position.x, y: b.body!.position.y, angle: b.body!.angle,
                w: b.boxOptions.w, h: b.boxOptions.h, color: b.color, type: b.boxOptions.type as number,
            }))
    }
    /** Texts of the embedding word boxes currently in the world. */
    wordTexts = (): string[] => {
        return this.shapesFac.boxes.filter(b => b.embedding !== undefined && b.body).map(b => b.text)
    }
    removeWords = (words: readonly string[]) => {
        const gone = new Set(words)
        this.shapesFac.boxes
            .filter(b => b.embedding !== undefined && b.body && gone.has(b.text))
            .forEach(b => this.collisionHandler.removeBody(b.body!, false, b.matterId))
    }
    /** Removes every word box (used when a timed round restarts in the same world). */
    clearWordBoxes = () => {
        deps.pendingWordSpawns = []
        this.pendingMolecules = []
        this.shapesFac.boxes
            .filter(b => b.embedding !== undefined && b.body)
            .forEach(b => this.collisionHandler.removeBody(b.body!, false, b.matterId))
    }
    spawnQueuedWords = () => {
        const { width, height } = deps.browserInfo
        const batch = deps.pendingWordSpawns.splice(0, CustomWorld.maxSpawnsPerFrame)
        const onBoard = new Set(this.wordTexts())
        batch.forEach(({ word, x, y, color }) => {
            if (onBoard.has(word)) return
            // Handed-over positions can sit on the canvas edge (projected from 3D); a box spawned
            // there overlaps a wall, gets pushed outside, and is deleted, so keep it inside.
            const [rx, ry] = x !== undefined && y !== undefined
                ? [Math.min(Math.max(x, 80), width - 80), Math.min(Math.max(y, 60), height - 60)]
                : this.openSpawnPoint(width, height)
            const box = this.shapesFac.createWordBox(word, rx, ry)
            if (color) box.setColor(color)
        })
        // New player words, analogy words, and imports get focus, even if already on the board.
        const focus = focusTargets(batch)
        if (focus.length > 0) this.focusWords(focus)
    }
    /** Molecules handed over from 3D, bonded again once their words are on the board (Task 5.15.1). */
    private pendingMolecules: string[][] = []
    restoreMolecules = () => {
        if (this.pendingMolecules.length === 0) return
        const { now, later } = moleculesToRestore(this.pendingMolecules, new Set(this.wordTexts()), deps.pendingWordSpawns.length === 0)
        this.pendingMolecules = later
        now.forEach(words => this.semanticPhysics.bondWords(words))
    }
    moleculeWords = (): string[][] => this.semanticPhysics.moleculeWords()
    /** 2D focus: the words pulse for a few seconds (no camera to move until 2D zoom, Task 5.7.1). */
    focusWords = (words: readonly string[]) => {
        const wanted = new Set(words)
        const until = performance.now() + CustomWorld.focusMs
        this.shapesFac.boxes.forEach(box => { if (box.embedding !== undefined && wanted.has(box.text)) box.focusUntil = until })
    }
    focusedWords = (): string[] => {
        const now = performance.now()
        return this.shapesFac.boxes.filter(box => box.embedding !== undefined && box.focusUntil > now).map(box => box.text)
    }
    /** Hover reveals the similarity numbers of the word under the pointer. */
    handleHover = (x: number, y: number) => {
        const box = this.shapesFac.boxes.find(b => b.embedding !== undefined && this.checkLocationIsInBox(b, x, y))
        this.semanticOverlay.setHovered(box)
    }
    /** A random point that is not under the dashboard overlay, wherever it has been moved. */
    openSpawnPoint = (width: number, height: number): [number, number] => {
        let point: [number, number] = [width / 2, height / 2]
        for (let attempt = 0; attempt < 20; attempt++) {
            point = [100 + Math.random() * Math.max(1, width - 200), 100 + Math.random() * Math.max(1, height - 180)]
            if (!deps.overlayRect || !insideKeepOut(point, deps.overlayRect, 60)) break
        }
        return point
    }
    moveBoxIfOneSelected = (x: number, y: number) => {
        if (deps.boxLastClicked && deps.boxLastClicked.body) {
            // Keep a held word on the board: past the edge, Box.show deletes it as out of bounds (a finger
            // easily leaves the narrow canvas on a phone).
            const { w, h } = deps.boxLastClicked.boxOptions
            const { width, height } = deps.browserInfo
            const cx = Math.min(Math.max(x, w / 2), Math.max(w / 2, width - w / 2))
            const cy = Math.min(Math.max(y, h / 2), Math.max(h / 2, height - h / 2))
            Matter.Body.setPosition(deps.boxLastClicked.body, { x: cx, y: cy })
            Matter.Body.setVelocity(deps.boxLastClicked.body, { x: 0, y: 0 })
        }
    }
    handleWindowResize = (width: number, height: number) => {
        if (deps.world) {
            deps.world.bounds.max.x = width
            deps.world.bounds.max.y = height
        }
        this.shapesFac.updateHardBodies()
        this.shapesFac.updatePreviewBoxes()
    }
    checkLocationIsInBox = (box: Box, x: number, y: number, slop: number = 0): boolean => {
        const { w, h } = box.boxOptions
        const [boxW, boxH] = [w + 2 * slop, h + 2 * slop]
        if (!box.body) return false
        const { position } = box.body
        const { x: xPos, y: yPos } = position
        if (
            x < xPos + boxW / 2 &&
            x > xPos - boxW / 2 &&
            y < yPos + boxH / 2 &&
            y > yPos - boxH / 2
        ) {
            return true
        }
        return false
    }
    /** Letters mode pacing: the last drop (see game/letterDrops.ts). */
    private lastDrop: DropState | undefined
    addShape = (mx: number, my: number, dragging: boolean = false) => {
        const { view } = stores.menuStore
        // Timed rounds have a scarce, dealt word supply, and Connect counts every word as a move:
        // clicking empty space adds nothing.
        if (view === "game" || view === "puzzle") return
        if (view === "fountain") {
            if (!semanticEngine.isReady) return
            // The next-up word (Feature 2.16): exactly what the "next" chip showed.
            const word = takeNextWord(stores)
            if (word) this.shapesFac.createWordBox(word, mx, my)
        } else {
            const previewTopBarHeight = 75
            if (my < previewTopBarHeight) return
            // One letter at a time (owner, 2026-10-06): paced, spread out when dragging, capped per board.
            const onBoard = this.shapesFac.boxes.filter(b => b.body).length
            const now = performance.now()
            const verdict = canDrop(this.lastDrop, now, mx, my, onBoard, dragging)
            if (!verdict.ok) {
                if (verdict.reason === "full") this.typographyDisplay.flash(`The board holds ${LETTER_DROPS.maxOnBoard} pieces: merge letters into words first`)
                return
            }
            this.lastDrop = { lastAt: now, lastX: mx, lastY: my }
            const tile = LETTER_DROPS.tile
            let newBoxOptions: ShapeBase = {
                x: mx, y: my, w: tile, h: tile, options: {}, border: 1
            }
            const options = decordateWithTextProps(newBoxOptions)
            options.textSize = tile * 0.6
            this.shapesFac.createBox(options)
        }
    }
    draw = () => {
        const { p } = deps
        if (p) {
            p.background(palettes[stores.menuStore.theme].canvas)
            
            const { view } = stores.menuStore
            if (isWordView(view)) {
                this.healBrokenBodies()
                this.keepWordsOnBoard()
                this.spawnQueuedWords()
                this.restoreMolecules()
                this.applyColorHints()
                this.updateZoom()
                this.semanticOverlay.drawThreads(p)
            }
            
            this.shapesFac.hardBodies.forEach(body => body && body.show())
            this.shapesFac.boxes = this.shapesFac.boxes.filter((box: Box) => box && box.body && !box.outOfBounds)
            this.shapesFac.boxes.forEach(box => box.show())
            if (isWordView(view)) this.semanticOverlay.drawThreadLabels(p)
            
            if (view === "sandbox") {
                this.shapesFac.previewBoxes.forEach(previewBox => previewBox.show())
            }
            
            this.typographyDisplay.show()
        }
    }
}