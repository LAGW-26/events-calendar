import { getEvents } from "@/lib/getEvents"

export default async function EventsPage() {
  const events = await getEvents()

  return (
    <main style={{ padding: 40 }}>
      <h1>Upcoming Events</h1>

      <ul style={{ marginTop: 20, listStyle: "none", padding: 0 }}>
        {events.map((event, index) => (
          <li
            key={index}
            style={{
              marginBottom: 20,
              paddingBottom: 16,
              borderBottom: "1px solid #e5e5e5",
            }}
          >
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <strong>{event.title}</strong>
              <div style={{ color: "#555", marginTop: 4 }}>
                {event.date} • {event.time}
              </div>
              <div style={{ color: "#777", marginTop: 2 }}>
                {event.venue}
              </div>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}
