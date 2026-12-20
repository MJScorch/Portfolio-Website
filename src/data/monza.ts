/**
 * Autodromo Nazionale Monza, traced by hand from the circuit map (north up,
 * not to survey accuracy). Coordinates are an arbitrary 1000-unit grid. It
 * starts on the start/finish line and runs in race direction: Rettifilo
 * chicane, Curva Grande, Roggia, both Lesmos, the Serraglio straight, Ascari,
 * then Parabolica back onto the main straight.
 */
type Segment = ["M" | "L", number, number] | ["C", number, number, number, number, number, number]

const MONZA: Segment[] = [
  ["M", 326, 880],
  ["L", 300, 520],
  // Variante del Rettifilo: hard right, then left.
  ["C", 297, 478, 310, 471, 322, 462],
  ["C", 334, 453, 322, 440, 318, 428],
  // Curva Grande, the long flat-out right.
  ["C", 312, 380, 360, 300, 450, 250],
  ["L", 560, 200],
  // Variante della Roggia: left, right.
  ["C", 575, 193, 585, 180, 600, 182],
  ["C", 615, 184, 620, 172, 632, 165],
  ["L", 700, 130],
  // Lesmo 1 and Lesmo 2.
  ["C", 740, 110, 770, 120, 780, 150],
  ["L", 795, 190],
  ["C", 805, 215, 800, 240, 790, 260],
  // Serraglio, under the old banking, down to Variante Ascari.
  ["L", 640, 800],
  ["C", 630, 830, 600, 840, 605, 865],
  ["C", 610, 890, 590, 905, 580, 920],
  ["L", 500, 1180],
  // Parabolica (Curva Alboreto), all the way round onto the main straight.
  ["C", 470, 1260, 430, 1300, 390, 1290],
  ["C", 350, 1280, 340, 1220, 345, 1150],
  ["L", 326, 880],
]

/** Start/finish line, across the main straight. */
const START_LINE: [number, number, number, number] = [306, 880, 346, 880]

type Point = [number, number]

/**
 * Portrait keeps north up, which suits a phone. Landscape turns the circuit a
 * quarter-turn so the main straight runs along the bottom and the whole lap
 * fits a wide screen.
 */
const transforms: Record<"portrait" | "landscape", (p: Point) => Point> = {
  portrait: ([x, y]) => [x, y],
  landscape: ([x, y]) => [y, 1000 - x],
}

export function monzaGeometry(orientation: "portrait" | "landscape", padding = 60) {
  const t = transforms[orientation]
  const points: Point[] = []
  const d = MONZA.map(([cmd, ...nums]) => {
    const out: number[] = []
    for (let i = 0; i < nums.length; i += 2) {
      const p = t([nums[i], nums[i + 1]])
      points.push(p)
      out.push(...p)
    }
    return `${cmd}${out.map((n) => Math.round(n)).join(" ")}`
  }).join(" ")

  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const minX = Math.min(...xs) - padding
  const minY = Math.min(...ys) - padding
  const viewBox = `${minX} ${minY} ${Math.max(...xs) + padding - minX} ${Math.max(...ys) + padding - minY}`

  const [a, b] = [t([START_LINE[0], START_LINE[1]]), t([START_LINE[2], START_LINE[3]])]
  return { d: `${d} Z`, viewBox, startLine: { x1: a[0], y1: a[1], x2: b[0], y2: b[1] } }
}
