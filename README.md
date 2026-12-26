<p align="left">
  <a href="https://tbceducation.ge" target="_blank" rel="noopener noreferrer">
    <img src="public/assets/tbc-logo.png" alt="თიბისის განათლება" width="96" />
  </a>
</p>

# ჭკვიანი ცხრილი (Smart Timetable)

ფინალური პროექტი **TBC TechSchool x GeoLab**-ის კურსისთვის **„Full Stack დეველოპმენტი ხელოვნური ინტელექტის დახმარებით“**.
ავტორი: **დავით ჯაჭვაძე**

ეს არის სასკოლო ცხრილის მართვის Full-Stack ვებ-აპლიკაცია, რომელიც ეხმარება სკოლის სასწავლო ნაწილს კვირის ცხრილის შედგენაში, გადაფარვების (კონფლიქტების) პრევენციაში და მასწავლებლის გაცდენისას შემცვლელის სწრაფად მოძიებაში.

- თიბისის განათლება: https://tbceducation.ge
- Front-End (Vercel): https://smarttimetable1.vercel.app/
- Back-End API (Render): https://tbc-final-72bi.onrender.com
- API სტატუსი (Health Check): https://tbc-final-72bi.onrender.com/api/health
- GitHub Repository: https://github.com/davitjachvadze1-tech/TBC-FINAL

*(Front-End განთავსებულია Vercel-ზე და `VITE_API_URL=https://tbc-final-72bi.onrender.com`-ით უკავშირდება Render Back-End-ს.)*

---

## რას აკეთებს პროექტი

პროექტში სამი როლია, თითოეულს თავისი გვერდი და უფლებები აქვს:

### 1. სასწავლო ნაწილი (`admin`)
- კვირის ცხრილის ნახვა და რედაქტირება (Drag-and-Drop და კლავიატურით გადაადგილება).
- კონფლიქტების მყისიერი შემოწმება: ერთი მასწავლებელი ორ კლასში, ოთახის გადაფარვა, კლასის ორმაგი გაკვეთილი და დატვირთვის ლიმიტები.
- მასწავლებლის გაცდენის რეგისტრაცია და ჩანაცვლების 3 საუკეთესო ვარიანტის ავტომატური შერჩევა (საგნის, კორპუსის, სართულის, თავისუფალი საათებისა და დატვირთვის მიხედვით ქულების სისტემით).
- ჩანაცვლების დადასტურება/უარყოფა და ცვლილებების ისტორია.
- სტატისტიკა და გრაფიკები (Recharts).
- ქართული ტექსტური ბრძანებების პარსერი (მაგ. მასწავლებლის გაცდენის სწრაფად დაფიქსირება ჩატის ფორმით; სერვერზე `GEMINI_API_KEY`-ის მითითებისას ემატება მოკლე განმარტებაც).
- ცხრილის ექსპორტი Excel-ში (`.xlsx`) და ბეჭდვის/PDF რეჟიმი.

### 2. მასწავლებელი (`teacher`)
- საკუთარი კვირის ცხრილის ნახვა.
- ჩანაცვლების შემოსული შემოთავაზებების ნახვა.
- კალენდარში გადატანა iCal (`.ics`) ფაილით / Google Calendar ლინკით.
- შეტყობინებების ნახვა და ბეჭდვის რეჟიმი.

### 3. მოსწავლე / მშობელი (`student_parent`)
- საკუთარი კლასის კვირის ცხრილის ნახვა.
- ჩანაცვლებული ან გაუქმებული გაკვეთილების მკაფიო მონიშვნა.
- ცხრილის ბეჭდვა / PDF-ად შენახვა.

### დამატებით
- ღია და მუქი თემა (Light / Dark mode), ქართული შრიფტი (FiraGO).
- შეტყობინებების გაგზავნის მოდული (SMS, Push, WhatsApp; გასაღებების გარეშე მუშაობს სიმულაციის რეჟიმში).
- მთავარი საპრეზენტაციო გვერდი (`/`) და 404 გვერდი არარსებული მისამართებისთვის.

---

## სწრაფი შემოწმება (შეფასებისთვის)

| რისი შემოწმებაც გინდათ | სად ნახოთ |
| --- | --- |
| ავტორიზაცია და რეგისტრაცია | `/login`, `/signup` (bcrypt + JWT) |
| როლებზე დაფუძნებული წვდომა | სცადეთ `/admin`-ზე შესვლა `student@skola.ge`-ით (`ProtectedRoute`) |
| CRUD და კონფლიქტების შემოწმება | `/admin` ცხრილის ტაბი და `/api/lessons` მარშრუტები |
| ჩანაცვლების ძრავა | `/admin` ჩანაცვლებების ტაბი და `src/engine/substitutionEngine.ts` |
| ბაზის სქემა | `server/models/schemas.ts` (11 Mongoose მოდელი) |
| უსაფრთხოება | `server/middleware/auth.ts`, `src/services/apiClient.ts` |
| ავტომატური ტესტები | `npm test` (Vitest) და `npm run test:e2e` (Playwright) |
| ექსპორტი | Excel (`.xlsx`), Print/PDF და iCal (`.ics`) |

---

## ტექნოლოგიები

- **Front-End:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, Motion, Lucide Icons, Recharts, SheetJS (`xlsx`), FiraGO (`@fontsource/firago`).
- **Back-End:** Node.js, Express.js, TypeScript (`tsx`).
- **ბაზა:** MongoDB + Mongoose (`MONGODB_URI`-ის გარეშე სერვერი ავტომატურად იყენებს seeded in-memory რეჟიმს, რომ პროექტი ეგრევე გაეშვას).
- **ავტორიზაცია და უსაფრთხოება:** `bcryptjs`, `jsonwebtoken` (JWT), CORS allowlist, სერვერული ვალიდაცია.
- **ტექსტის ანალიზი / განმარტება (არასავალდებულო):** `@google/genai` სერვერულ მხარეს (`server.ts`).
- **ტესტირება:** Vitest (unit) და Playwright (E2E).

---

## პროექტის სტრუქტურა

```text
/
├── public/assets/
│   └── tbc-logo.png               # თიბისის ლოგო
├── scripts/
│   └── seed.ts                    # საწყისი მონაცემების გენერირების სკრიპტი
├── server/
│   ├── db.ts                      # MongoDB კავშირი, seed მონაცემები და CRUD
│   ├── middleware/auth.ts         # JWT და როლის შემოწმების middleware
│   └── models/schemas.ts          # Mongoose სქემები
├── server.ts                      # Express სერვერი და REST API
├── src/
│   ├── components/                # AppShell, TimetableGrid, DesignPrimitives და სხვ.
│   ├── context/AppContext.tsx     # გლობალური state, სესია, API სინქრონიზაცია
│   ├── data/seedData.ts           # საწყისი სასკოლო მონაცემები
│   ├── engine/
│   │   ├── conflicts.ts           # კონფლიქტების შემოწმების ლოგიკა
│   │   ├── substitutionEngine.ts  # ჩანაცვლების ქულების დათვლის ლოგიკა
│   │   ├── georgianCommandParser.ts # ქართული ბრძანებების პარსერი
│   │   └── __tests__/             # Vitest unit ტესტები (3 ფაილი)
│   ├── pages/                     # LandingPage, AuthPage, AdminWorkspace, TeacherPortal, StudentPortal, NotFoundPage
│   ├── repositories/              # TimetableRepository (ლოკალური საცავი)
│   ├── services/                  # apiClient, exportService, notificationService
│   ├── types/timetable.ts         # TypeScript ტიპები
│   ├── App.tsx                    # მარშრუტები და ProtectedRoute
│   └── index.css                  # Tailwind და შრიფტის სტილები
├── tests/e2e/
│   └── timetable.spec.ts          # Playwright E2E ტესტი
├── .env.example
├── vercel.json
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

---

## ლოკალურად გაშვება

დაგჭირდებათ Node.js (v20+ რეკომენდებულია; `npm start` იყენებს `node server.ts`).

1. დააინსტალირეთ დამოკიდებულებები:
   ```bash
   npm install
   ```
2. დააკოპირეთ `.env.example` ფაილი და დაარქვით `.env`:
   ```bash
   cp .env.example .env
   ```
   *(PowerShell-ზე: `Copy-Item .env.example .env`)*
   საწყისი გაშვებისთვის `MONGODB_URI`-ის შევსება სავალდებულო არ არის — ბაზის გარეშე სერვერი მუშაობს ჩაშენებულ in-memory რეჟიმში.
3. გაუშვით dev სერვერი:
   ```bash
   npm run dev
   ```
4. TypeScript შემოწმება:
   ```bash
   npm run lint
   ```
5. Unit ტესტები:
   ```bash
   npm test
   ```
6. Production build და გაშვება:
   ```bash
   npm run build
   npm start
   ```

---

## გარემოს ცვლადები (`.env`)

| ცვლადი | საჭიროა? | დანიშნულება |
| --- | --- | --- |
| `MONGODB_URI` | არასავალდებულო | MongoDB Atlas კავშირის სტრიქონი. ცარიელზე ირთვება in-memory რეჟიმი. |
| `JWT_SECRET` | Production-ში კი | JWT ტოკენების ხელმოწერის გასაღები. ლოკალურად გენერირდება დროებითი გასაღები. |
| `CORS_ORIGIN` | Production-ში კი | დაშვებული Front-End მისამართები, მძიმით გამოყოფილი. |
| `VITE_API_URL` | ცალკე ჰოსტინგზე | Back-End-ის მისამართი, თუ Front-End Vercel-ზეა და API Render-ზე. |
| `DEMO_SEED_PASSWORD` | არასავალდებულო | საწყისი დემო ანგარიშების პაროლი (ნაგულისხმევი: `skola2026`). |
| `GEMINI_API_KEY` | არასავალდებულო | Gemini გასაღები სერვერული განმარტებებისა და ბრძანების ანალიზისთვის. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | არასავალდებულო | SMS შეტყობინებების გასაგზავნად. |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | არასავალდებულო | WhatsApp API ინტეგრაციისთვის. |
| `APP_URL` | არასავალდებულო | აპლიკაციის საჯარო URL. |

`.env` ფაილი დამატებულია `.gitignore`-ში და GitHub-ზე არ იტვირთება.

---

## დემო ანგარიშები

| როლი | ელფოსტა | პაროლი |
| --- | --- | --- |
| ადმინისტრატორი | `admin@skola.ge` | `skola2026` |
| მასწავლებელი | `giorgi@skola.ge` | `skola2026` |
| მოსწავლე / მშობელი | `student@skola.ge` | `skola2026` |

*(პაროლის შეცვლა შეიძლება `DEMO_SEED_PASSWORD` ცვლადით.)*

---

## გვერდები (Front-End მარშრუტები)

| მისამართი | აღწერა | წვდომა |
| --- | --- | --- |
| `/` | მთავარი გვერდი | საჯარო |
| `/login` | შესვლის გვერდი | საჯარო |
| `/signup` | რეგისტრაცია (მოსწავლე/მშობელი) | საჯარო |
| `/admin` | სასწავლო ნაწილის სამუშაო პანელი | `admin` |
| `/teacher` | მასწავლებლის კაბინეტი | `teacher` |
| `/student` | მოსწავლის / მშობლის ცხრილი | `student_parent` |
| `*` | 404 გვერდი | საჯარო |

---

## მონაცემთა ბაზის სქემა (MongoDB / Mongoose)

მოდელები გაწერილია `server/models/schemas.ts`-ში:

- **User:** `id`, `full_name`, `role` (`admin` | `teacher` | `student_parent`), `email` (unique), `phone`, `class_id`, `approved`, `passwordHash` (`select: false`).
- **Teacher:** `id`, `profile_id`, `subjects[]`, `max_hours_per_week`, `building_id`.
- **Room:** `id`, `number`, `building`, `floor`, `type` (`regular` | `lab` | `gym` | `library`).
- **Subject:** `id`, `name_ka`, `is_heavy`, `required_room_type`.
- **SchoolClass:** `id`, `name`, `grade`, `homeroom_room_id`.
- **TeacherAvailability:** `teacher_id`, `day` (0-4), `period` (1-7), `is_available`.
- **Lesson:** `id`, `class_id`, `subject_id`, `teacher_id`, `room_id`, `day` (0-4), `period` (1-7), `status` (`scheduled` | `substituted` | `cancelled`), `original_teacher_id`.
- **Absence:** `id`, `teacher_id`, `date`, `day`, `periods[]`, `reason`, `status`, `created_at`.
- **Substitution:** `id`, `absence_id`, `lesson_id`, `proposed_teacher_id`, `proposed_room_id`, `score`, `breakdown[]`, `ai_explanation_ka`, `status`, `decided_by`, `decided_at`.
- **Notification:** `id`, `channel` (`sms` | `push` | `whatsapp`), `recipient`, `recipient_role`, `message`, `sent_at`, `status`, `provider`.
- **ChangeLog:** `id`, `action_ka`, `actor_name`, `actor_id`, `timestamp`, `previous_lessons`, `next_lessons`.

---

## REST API

დაცულ მარშრუტებზე საჭიროა ჰედერი: `Authorization: Bearer <token>`.

| მეთოდი | მარშრუტი | წვდომა | აღწერა |
| --- | --- | --- | --- |
| `GET` | `/api/health` | საჯარო | სერვერის და ბაზის სტატუსი |
| `POST` | `/api/auth/register` | საჯარო | რეგისტრაცია (ადმინის დადასტურების მოლოდინში) |
| `POST` | `/api/auth/login` | საჯარო | შესვლა და JWT ტოკენის მიღება |
| `GET` | `/api/auth/me` | JWT | მიმდინარე მომხმარებლის მონაცემები |
| `GET` | `/api/timetable` | საჯარო | სრული ცხრილის დატასეტი |
| `PUT` | `/api/timetable` | `admin`, `teacher` | ცხრილის განახლება |
| `POST` | `/api/timetable/reset` | `admin` | დემო მონაცემების საწყისზე დაბრუნება |
| `GET` | `/api/lessons` | საჯარო | გაკვეთილები (ფილტრები: `class_id`, `teacher_id`) |
| `GET` | `/api/lessons/:id` | საჯარო | ერთი გაკვეთილი ID-ით |
| `POST` | `/api/lessons` | `admin` | ახალი გაკვეთილის დამატება |
| `PUT` | `/api/lessons/:id` | `admin` | გაკვეთილის რედაქტირება |
| `DELETE` | `/api/lessons/:id` | `admin` | გაკვეთილის წაშლა |
| `GET` | `/api/classes` | საჯარო | კლასების სია |
| `GET` | `/api/teachers` | საჯარო | მასწავლებლების სია |
| `GET` | `/api/rooms` | საჯარო | ოთახების სია |
| `GET` | `/api/subjects` | საჯარო | საგნების სია |
| `POST` | `/api/ai/explain-substitution` | JWT | ჩანაცვლების მოკლე განმარტება |
| `POST` | `/api/ai/parse-command` | JWT | ქართული ტექსტური ბრძანების ანალიზი |
| `POST` | `/api/notifications/dispatch` | JWT | შეტყობინების გაგზავნა |

### Postman / Thunder Client-ში შემოწმების მოკლე მაგალითი

1. გააგზავნეთ `POST /api/auth/login` ტანით:
   ```json
   {
     "email": "admin@skola.ge",
     "password": "skola2026"
   }
   ```
2. პასუხიდან მიღებული `token` ჩასვით Authorization ჰედერში:
   ```text
   Authorization: Bearer <token>
   ```
3. შეამოწმეთ CRUD:
   - `POST /api/lessons` — გაკვეთილის შექმნა (`class_id`, `subject_id`, `teacher_id`, `room_id`, `day`, `period`).
   - `GET /api/lessons/:id` — წაკითხვა.
   - `PUT /api/lessons/:id` — განახლება.
   - `DELETE /api/lessons/:id` — წაშლა.

---

## ტესტირება

```bash
npm test          # Vitest unit ტესტები (3 ფაილი, 9 ტესტი: კონფლიქტები, ჩანაცვლება, პარსერი)
npm run test:e2e  # Playwright E2E ტესტი (tests/e2e/timetable.spec.ts)
npm run lint      # TypeScript ტიპების შემოწმება
```

---

## უსაფრთხოება

- პაროლები ინახება `bcryptjs` ჰეშით და `passwordHash` ველი API პასუხებში არ იგზავნება (`select: false`).
- JWT ტოკენი Front-End-ში ინახება მხოლოდ JavaScript მეხსიერებაში (`apiClient.ts`) და არა `localStorage`-ში.
- დაცული მარშრუტები მოწმდება `authenticateToken` და `requireRole` middleware-ებით.
- API გასაღებები (`GEMINI_API_KEY`, Twilio/WhatsApp) იკითხება მხოლოდ სერვერზე.
- შეყვანის მონაცემები მოწმდება სერვერის მხარეს და შეცდომები ბრუნდება ერთიანი JSON ფორმატით.

---

## განთავსება (Deployment)

1. **MongoDB Atlas:** შექმენით კლასტერი, მომხმარებელი და დააკოპირეთ `MONGODB_URI`.
2. **Back-End (Render):**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Env ცვლადები: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN` (Vercel-ის URL), საჭიროებისამებრ `GEMINI_API_KEY`.
3. **Front-End (Vercel):**
   - `vercel.json` უკვე გაწერილია SPA rewrite-ისთვის.
   - დაამატეთ `VITE_API_URL` Render-ის მისამართით.
   - იგივე Vercel დომენი ჩაწერეთ Render-ის `CORS_ORIGIN`-ში.
