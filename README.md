# Mee Matadar

A message and contact helper for local election and community campaigns. Mee Matadar means "I am a voter" in Marathi.

## The problem it solves

Volunteers in a local campaign call and message people from their own phones. They type the same text again and again, forget who was already contacted and call people who asked not to be called.

**What users run into**

- The same message is typed dozens of times
- Nobody knows who was contacted, or when
- People who said no are contacted again
- A simple banner for a festival or meeting needs a designer

## Features

- Saved SMS and WhatsApp templates, with your name and contact added at the end
- Write `{name}` in a template to greet every receiver by name
- Opens WhatsApp or SMS with the message ready. You press send yourself
- Phone number check before anything opens
- Shows how many SMS a message needs, also for Hindi and Marathi
- History with search, "send again" and a CSV file
- Block list: blocked numbers cannot be messaged
- Asks first when a number already got a message in the last 24 hours
- Banner maker with your name and text, saved as a picture
- Chart of the messages of the last seven days
- Example messages for festivals, payments, appointments and offers
- Block many numbers at once
- Backup file to move to another phone or browser
- Separate data for each account on the device

## Built with

- React 19, React Router and Vite
- Web Crypto API for passwords
- Vitest

## Run it locally

```bash
git clone https://github.com/72897/me-matdar-webapp.git
cd me-matdar-webapp
npm install
npm start
```

Open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm start` | Development server |
| `npm run build` | Production build in `build/` |
| `npm test` | Unit tests |

Needs Node.js 22 or newer.

## Good to know

There is no server. Accounts, history and templates stay in the browser where they were made. The app does not send anything on its own. Message only people who agreed to it, and follow the election and telecom rules for your area.

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
