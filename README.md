# ჭკვიანი ცხრილი (Smart Timetable)

სასკოლო ცხრილის მართვის, კონფლიქტების პრევენციისა და ჩანაცვლებების ავტომატიზაციის სრული Full-Stack ვებ-აპლიკაცია.
პროექტი შექმნილია **TBC TechSchool x GeoLab** Full Stack Development კურსის ფინალური პროექტის ტექნიკური დოკუმენტის მიხედვით.

[თიბისის განათლება](https://tbceducation.ge)

## პროექტის მიზანი

სკოლები ყოველწლიურად დიდ დროს ხარჯავენ გაკვეთილების ცხრილის შედგენასა და მასწავლებლის გაცდენისას ჩანაცვლებების ხელით მოძიებაზე. „ჭკვიანი ცხრილი“ აერთიანებს:

- კვირის ცხრილის ინტერაქტიულ Drag-and-Drop რედაქტირებას კონფლიქტების მყისიერი შემოწმებით.
- მასწავლებლის გაცდენისას ოპტიმალური ჩანაცვლების ავტომატურ შერჩევას (კვალიფიკაციის, კორპუსის, სართულისა და საათობრივი დატვირთვის მიხედვით).
- სამი განსხვავებული პორტალის როლურ მართვას: სასწავლო ნაწილი (ადმინისტრატორი), მასწავლებელი, მოსწავლე/მშობელი.
- Excel (.xlsx), PDF/ბეჭდვისა და iCal/Google Calendar ექსპორტს.
- SMS, Push და WhatsApp შეტყობინებების ცენტრს.
- სერვერის მხარეს დაცულ Gemini ინტეგრაციას ქართული ბრძანებების გასაანალიზებლად და ჩანაცვლების მოკლე განმარტების მოსამზადებლად.

## ტექნოლოგიური სტეკი

- **Front-End**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, Motion (Framer Motion), Lucide Icons, Recharts, SheetJS (`xlsx`), FiraGO ქართული შრიფტი.
- **Back-End**: Node.js, Express.js, TypeScript (`tsx`), RESTful API.
- **Database**: MongoDB და Mongoose (`server/models/schemas.ts`), ავტომატური in-memory fallback რეჟიმით, როდესაც `MONGODB_URI` არ არის მითითებული.
- **Security & Auth**: `bcryptjs` (პაროლების ჰეშირება, salt rounds 10), `jsonwebtoken` (JWT ავტორიზაცია, როლებზე დაფუძნებული middleware), სერვერის მხარეს გასაღებების შენახვა, CORS allowlist და შეყვანის ვალიდაცია.
- **AI**: `@google/genai` (მხოლოდ სერვერულ API მარშრუტებში).
- **Testing**: Vitest.

## საქაღალდეების სტრუქტურა

```text
/
├── server/
│   ├── db.ts                  # MongoDB კავშირი, seed მონაცემები და CRUD ფუნქციები
│   ├── middleware/auth.ts     # JWT გენერაცია, ვერიფიკაცია და როლის შემოწმება
│   └── models/schemas.ts      # Mongoose სქემები და მოდელები
├── server.ts                  # Express სერვერი, REST API და Vite/static სერვინგი
├── src/
│   ├── components/            # AppShell, TimetableGrid, DesignPrimitives (TBC ლოგო) და სხვა UI კომპონენტები
│   ├── context/AppContext.tsx # გლობალური მდგომარეობა, JWT სესია და API სინქრონიზაცია
│   ├── data/seedData.ts       # საწყისი სასკოლო მონაცემები
│   ├── engine/                # კონფლიქტების შემმოწმებელი, ჩანაცვლების ძრავა, ქართული ბრძანებების პარსერი
│   ├── pages/                 # LandingPage, AuthPage, AdminWorkspace, TeacherPortal, StudentPortal
│   ├── repositories/          # ლოკალური საცავის აბსტრაქცია
│   ├── services/              # apiClient (JWT მეხსიერებაში), export და notification სერვისები
│   ├── types/timetable.ts     # TypeScript ტიპები
│   ├── App.tsx                # React Router მარშრუტები და ProtectedRoute
│   └── index.css              # Tailwind CSS და FiraGO შრიფტის კონფიგურაცია
├── tests/                     # ავტომატური Vitest ტესტები
├── .env.example               # გარემოს ცვლადების შაბლონი (საიდუმლოებების გარეშე)
└── package.json
```

## ლოკალურად გაშვება

1. დააინსტალირეთ პაკეტები:
   ```bash
   npm install
   ```
2. შექმენით `.env` ფაილი `.env.example`-ის მიხედვით და საჭიროებისამებრ შეავსეთ ცვლადები.
3. გაუშვით განვითარების სერვერი:
   ```bash
   npm run dev
   ```
4. გაუშვით ტესტები:
   ```bash
   npm test
   ```
5. საწარმოო (production) ბილდი და გაშვება:
   ```bash
   npm run build
   npm start
   ```

## გარემოს ცვლადები (`.env`)

საიდუმლო მნიშვნელობები არასდროს უნდა აიტვირთოს GitHub რეპოზიტორიში. გამოიყენეთ მხოლოდ ცვლადების სახელები:

| ცვლადი | დანიშნულება |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string. თუ ცარიელია, სერვერი მუშაობს seeded in-memory რეჟიმში. |
| `JWT_SECRET` | საიდუმლო გასაღები JWT ტოკენების ხელმოწერისთვის (Render/production გარემოში სავალდებულოა). ლოკალურად გამოიყენება შემთხვევითი დროებითი გასაღები. |
| `CORS_ORIGIN` | დაშვებული Front-End დომენები მძიმით გამოყოფილი (მაგ: `https://your-app.vercel.app`). |
| `GEMINI_API_KEY` | Google Gemini API გასაღები (მხოლოდ სერვერის მხარეს). |
| `DEMO_SEED_PASSWORD` | არასავალდებულო საწყისი დემო პაროლი seed ანგარიშებისთვის (ნაგულისხმევი: `skola2026`). |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | არასავალდებულო SMS სერვისის პარამეტრები. |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | არასავალდებულო WhatsApp API პარამეტრები. |
| `APP_URL` | აპლიკაციის საჯარო URL. |

## დემო ანგარიშები

| როლი | ელფოსტა | პაროლი (preview) |
| --- | --- | --- |
| ადმინისტრატორი | `admin@skola.ge` | `skola2026` |
| მასწავლებელი | `giorgi@skola.ge` | `skola2026` |
| მოსწავლე / მშობელი | `student@skola.ge` | `skola2026` |

## MongoDB (Mongoose) კოლექციები და სქემა

მოდელები აღწერილია ფაილში `server/models/schemas.ts`:

- **User**: `id`, `full_name`, `role` (`admin` | `teacher` | `student_parent`), `email` (unique), `phone`, `class_id`, `approved`, `passwordHash` (`select: false`).
- **Teacher**: `id`, `profile_id`, `subjects[]`, `max_hours_per_week`, `building_id`.
- **Room**: `id`, `number`, `building`, `floor`, `type` (`regular` | `lab` | `gym` | `library`).
- **Subject**: `id`, `name_ka`, `is_heavy`, `required_room_type`.
- **SchoolClass**: `id`, `name`, `grade`, `homeroom_room_id`.
- **TeacherAvailability**: `teacher_id`, `day` (0-4), `period` (1-7), `is_available`.
- **Lesson**: `id`, `class_id`, `subject_id`, `teacher_id`, `room_id`, `day` (0-4), `period` (1-7), `status` (`scheduled` | `substituted` | `cancelled`), `original_teacher_id`.
- **Absence**: `id`, `teacher_id`, `date`, `day`, `periods[]`, `reason`, `status`, `created_at`.
- **Substitution**: `id`, `absence_id`, `lesson_id`, `proposed_teacher_id`, `proposed_room_id`, `score`, `breakdown[]`, `ai_explanation_ka`, `status`, `decided_by`, `decided_at`.
- **Notification**: `id`, `channel` (`sms` | `push` | `whatsapp`), `recipient`, `recipient_role`, `message`, `sent_at`, `status`, `provider`.
- **ChangeLog**: `id`, `action_ka`, `actor_name`, `actor_id`, `timestamp`, `previous_lessons`, `next_lessons`.

## Front-End მარშრუტები (React Router)

| გზა | გვერდი | წვდომა |
| --- | --- | --- |
| `/` | მთავარი საპრეზენტაციო გვერდი | საჯარო |
| `/login` | ავტორიზაცია | საჯარო |
| `/signup` | მშობლის / მოსწავლის რეგისტრაცია | საჯარო |
| `/admin` | სასწავლო ნაწილის პანელი | მხოლოდ `admin` |
| `/teacher` | მასწავლებლის კაბინეტი | მხოლოდ `teacher` |
| `/student` | მოსწავლის / მშობლის ცხრილი | მხოლოდ `student_parent` |

## REST API მარშრუტები (Postman / Thunder Client)

დაცულ მარშრუტებზე აუცილებელია ჰედერი: `Authorization: Bearer <JWT_TOKEN>`.

| მეთოდი | მარშრუტი | წვდომა | აღწერა |
| --- | --- | --- | --- |
| `GET` | `/api/health` | საჯარო | სერვერის და ბაზის რეჟიმის სტატუსი |
| `POST` | `/api/auth/register` | საჯარო | მშობლის/მოსწავლის რეგისტრაცია (მოლოდინის რეჟიმით, `201`) |
| `POST` | `/api/auth/login` | საჯარო | შესვლა bcrypt შემოწმებით და JWT ტოკენის დაბრუნებით |
| `GET` | `/api/auth/me` | JWT | მიმდინარე ავტორიზებული მომხმარებლის პროფილი |
| `GET` | `/api/timetable` | საჯარო | სრული ცხრილის მონაცემების წამოღება |
| `PUT` | `/api/timetable` | JWT (`admin`, `teacher`) | ცხრილის ცვლილებების შენახვა |
| `POST` | `/api/timetable/reset` | JWT (`admin`) | დემო მონაცემების განულება საწყის მდგომარეობაზე |
| `GET` | `/api/lessons` | საჯარო | გაკვეთილების სია (ფილტრები: `?class_id=...&teacher_id=...`) |
| `GET` | `/api/lessons/:id` | საჯარო | კონკრეტული გაკვეთილი ID-ით |
| `POST` | `/api/lessons` | JWT (`admin`) | ახალი გაკვეთილის დამატება (`201`) |
| `PUT` | `/api/lessons/:id` | JWT (`admin`) | გაკვეთილის განახლება |
| `DELETE` | `/api/lessons/:id` | JWT (`admin`) | გაკვეთილის წაშლა |
| `GET` | `/api/classes` | საჯარო | კლასების ცნობარი |
| `GET` | `/api/teachers` | საჯარო | მასწავლებლების ცნობარი |
| `GET` | `/api/rooms` | საჯარო | ოთახების ცნობარი |
| `GET` | `/api/subjects` | საჯარო | საგნების ცნობარი |
| `POST` | `/api/ai/explain-substitution` | JWT | ჩანაცვლების მოკლე ქართული განმარტება |
| `POST` | `/api/ai/parse-command` | JWT | ქართული ტექსტური ბრძანების ანალიზი |
| `POST` | `/api/notifications/dispatch` | JWT | შეტყობინების გაგზავნა (SMS/Push/WhatsApp) |

### მაგალითი (Postman / Thunder Client)

1. `POST /api/auth/login` ტანით:
   ```json
   {
     "email": "admin@skola.ge",
     "password": "<DEMO_PASSWORD>"
   }
   ```
2. დააკოპირეთ პასუხიდან მიღებული `token` და დაუმატეთ ჰედერში:
   `Authorization: Bearer <token>`
3. შეამოწმეთ CRUD:
   - `POST /api/lessons` ახალი გაკვეთილის შესაქმნელად (`class_id`, `subject_id`, `teacher_id`, `room_id`, `day`, `period`).
   - `GET /api/lessons/:id` ჩანაწერის სანახავად.
   - `PUT /api/lessons/:id` განახლებისთვის.
   - `DELETE /api/lessons/:id` წასაშლელად.

## უსაფრთხოება

- პაროლები ინახება მხოლოდ `bcryptjs` ჰეშის სახით (`passwordHash` არასდროს ბრუნდება API პასუხებში).
- JWT ტოკენი ინახება Front-End-ში მხოლოდ JavaScript მეხსიერებაში (არა `localStorage` ან `sessionStorage`-ში).
- მგრძნობიარე მარშრუტები დაცულია `authenticateToken` და `requireRole` middleware-ებით.
- Gemini API გასაღები გამოიყენება მხოლოდ სერვერზე (`server.ts`).
- ყველა POST/PUT მარშრუტზე სრულდება სერვერული ვალიდაცია და შეცდომები ბრუნდება ერთიანი JSON ფორმატით.

## განთავსება (Deployment: MongoDB Atlas + Render + Vercel)

1. **MongoDB Atlas**:
   - შექმენით უფასო კლასტერი, მომხმარებელი და დაუშვით ქსელის წვდომა.
   - დააკოპირეთ `MONGODB_URI`.
2. **Back-End (Render)**:
   - მიაბით GitHub რეპოზიტორია.
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment Variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (გრძელი შემთხვევითი მნიშვნელობა), `CORS_ORIGIN` (Vercel-ის URL), `GEMINI_API_KEY`.
3. **Front-End (Vercel)**:
   - მიაბით იგივე GitHub რეპოზიტორია და დააკონფიგურირეთ API პროქსი/ბაზის URL Render სერვერზე.
   - დარწმუნდით, რომ Vercel დომენი დამატებულია Render-ის `CORS_ORIGIN` ცვლადში.
