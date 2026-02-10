type Event = {
  title: string
  date: string
  time: string
  office: string
  subtype: string
  venue: string
  registrationUrl: string
}

/* =========================
   Office code conversions
========================= */
const OFFICE_MAP: Record<string, string> = {
  BYN: "Boynton Beach",
  LWR: "Lakewood Ranch",
  FLL: "Fort Lauderdale",
  CS: "Coral Springs",
  WES: "Weston",
}

/* =========================
   Sub-Type conversions
========================= */
const SUBTYPE_MAP: Record<string, string> = {
  WFR: "Workshop for Retirement",
  WGW: "Workshop",
  Steep: "Psychology of Retirement Movie",
}

/* =========================
   Sheet configuration
========================= */
const SHEETS = [
  "February 2026",
  "March 2026",
]

const SHEET_ID = "1lVu3w7OXcudrlxXXz4y7APULE0W3WFljuYK4m38xahI"

/* =========================
   Main backend function
========================= */
export async function getEvents(): Promise<Event[]> {
  const allEvents: (Event & { rawDate: Date })[] = []

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const sheetName of SHEETS) {
    const url =
      `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?` +
      `sheet=${encodeURIComponent(sheetName)}`

    const res = await fetch(url)
    const text = await res.text()

    // Extract JSON from Google gviz response
    const json = JSON.parse(
      text.substring(text.indexOf("{"), text.lastIndexOf("}") + 1)
    )

    const headers = json.table.cols.map((c: any) => c.label)
    const rows = json.table.rows

    for (const row of rows) {
      if (!row.c) continue

      const get = (name: string) =>
        row.c[headers.indexOf(name)]?.v ?? ""

      /* ---------- Date handling ---------- */
      const normalizedDate = get("Normalized Date")
      if (!normalizedDate) continue

      const eventDate = new Date(normalizedDate)
      if (isNaN(eventDate.getTime())) continue
      if (eventDate < today) continue

      const formattedDate = eventDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })

      /* ---------- Conversions ---------- */
      const officeRaw = get("Office")
      const subtypeRaw = get("Sub-Type")

      const office = OFFICE_MAP[officeRaw] ?? officeRaw
      const subtype = SUBTYPE_MAP[subtypeRaw] ?? subtypeRaw

      /* ---------- Time handling ---------- */
      let time = ""
      const timeCell = row.c[headers.indexOf("Time")]

      if (typeof timeCell?.v === "string") {
        // Handles: Date(1899,11,30,11,0,0)
        const match = timeCell.v.match(
          /Date\(\d+,\d+,\d+,(\d+),(\d+)/
        )

        if (match) {
          const hours = Number(match[1])
          const minutes = Number(match[2])

          const temp = new Date()
          temp.setHours(hours, minutes, 0, 0)

          time = temp.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })
        } else {
          // If it's already a clean string like "6:00 PM"
          time = timeCell.v
        }
      }


      const venue = get("Venue")

      /* ---------- Build event ---------- */
      allEvents.push({
        title: `${subtype} — ${office}`,
        date: formattedDate,
        time,
        office,
        subtype,
        venue,
        registrationUrl: get("Registration Hyperlink"),
        rawDate: eventDate,
      })
    }
  }

  // Sort chronologically & strip rawDate
  return allEvents
    .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
    .map(({ rawDate, ...event }) => event)
}



