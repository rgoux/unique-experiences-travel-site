// Unique Experiences Travel — static-site helpers
// This site is static (no server). We use mailto: for contact and .ics generation for appointments.

function $(sel){ return document.querySelector(sel); }

function makeICS({ title, description, location, startISO, endISO }){
  // Very small iCalendar generator (UTC). Many calendar apps accept this.
  const dt = (iso)=> iso.replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const uid = `${Date.now()}@unique-experiences-travel`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Unique Experiences Travel//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dt(new Date().toISOString())}`,
    `DTSTART:${dt(startISO)}`,
    `DTEND:${dt(endISO)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function download(filename, content, mime){
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=> URL.revokeObjectURL(url), 1000);
}

function initContact(){
  const form = $('#contactForm');
  if(!form) return;

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = $('#c_name').value.trim();
    const email = $('#c_email').value.trim();
    const topic = $('#c_topic').value.trim();
    const msg = $('#c_message').value.trim();

    const owner = form.dataset.ownerEmail || 'owner@example.com';
    const subject = encodeURIComponent(`[Unique Experiences Travel] ${topic || 'New message'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${msg}\n`
    );

    window.location.href = `mailto:${owner}?subject=${subject}&body=${body}`;
  });
}

function initMeeting(){
  const form = $('#meetingForm');
  if(!form) return;

  form.addEventListener('submit', (e)=>{
    e.preventDefault();

    const name = $('#m_name').value.trim();
    const email = $('#m_email').value.trim();
    const type = $('#m_type').value;
    const date = $('#m_date').value; // YYYY-MM-DD
    const time = $('#m_time').value; // HH:MM
    const notes = $('#m_notes').value.trim();

    if(!date || !time){
      alert('Pick a date and time first.');
      return;
    }

    // Treat provided date/time as local time.
    const start = new Date(`${date}T${time}:00`);
    const end = new Date(start.getTime() + 30*60*1000);

    const startISO = start.toISOString();
    const endISO = end.toISOString();

    const title = `Travel planning call — ${type}`;
    const description = `Client: ${name} (${email})\nType: ${type}\nNotes: ${notes || '(none)'}`;

    const ics = makeICS({
      title,
      description,
      location: 'Phone / Zoom (details by email)',
      startISO,
      endISO
    });

    // Download .ics the client can add to their calendar.
    download('unique-experiences-travel-booking.ics', ics, 'text/calendar');

    // Also prep an email to owner to confirm the request.
    const owner = form.dataset.ownerEmail || 'owner@example.com';
    const subj = encodeURIComponent(`[Booking request] ${type} — ${date} ${time}`);
    const body = encodeURIComponent(
      `${description}\n\nProposed time (your local): ${start.toString()}\n\nIf you use a scheduling tool (Calendly), paste your link into this page later.`
    );
    window.location.href = `mailto:${owner}?subject=${subj}&body=${body}`;
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  initContact();
  initMeeting();
});
