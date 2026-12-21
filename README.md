# SkillSphere Academy

A full-stack online course platform: **React + Tailwind** frontend, **Node/Express + MongoDB (Mongoose)** backend, **JWT** auth, student and admin dashboards, and a **Razorpay** payment flow where enrollment happens only after backend signature verification.

```
skillsphere-academy/
├── server/                 Express API (MVC)
│   ├── config/             db.js, razorpay.js
│   ├── models/             User, Course, Enrollment, Payment, Subscriber, Message
│   ├── controllers/        auth, course, student, enrollment, payment, admin, public
│   ├── routes/             one router per resource
│   ├── middleware/         auth (JWT + roles), validate, upload (multer), error
│   ├── utils/              seed.js, fulfillPayment.js, courseView.js ...
│   └── server.js
└── client/                 React (Vite) + Tailwind
    └── src/ pages/ components/ context/ hooks/ api/
```

## 1. Requirements
- Node.js 18+
- MongoDB (local `mongod`, or a free MongoDB Atlas cluster)

## 2. Setup

```bash
# Backend
cd server
cp .env.example .env        # then edit .env (MONGO_URI, JWT_SECRET, ADMIN_*)
npm install
npm run seed                # creates the admin account + the 6 starter courses
npm run dev                 # API on http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev                 # site on http://localhost:5173
```

Generate a strong `JWT_SECRET`:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**Admin login:** use the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`, then open `/admin` (you are redirected automatically). **Change the default password before deploying.** Students register from the Sign Up page; the API never lets a client choose its own role.

## 3. Razorpay (test mode)

1. Create a Razorpay account and copy the **Test** keys from *Dashboard > Account & Settings > API Keys*.
2. Put them in `server/.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxx
   ```
3. Restart the server. Use Razorpay's [test cards / UPI](https://razorpay.com/docs/payments/payments/test-card-upi-details/) to try a purchase.
4. (Recommended) Add a webhook in the Razorpay Dashboard pointing to `https://YOUR-DOMAIN/api/payments/webhook` for the `payment.captured` event, with a secret you also set as `RAZORPAY_WEBHOOK_SECRET`. This enrolls the student even if they close the tab right after paying.

How the flow works:
1. Browser asks `POST /api/payments/create-order` with only a `courseId`. The **price is read from the database**, never from the client.
2. The server creates a Razorpay order and stores a `Payment` (status `created`).
3. The browser opens Razorpay Checkout with the **public key id only**.
4. On success the browser sends `order_id`, `payment_id` and `signature` to `POST /api/payments/verify`.
5. The server recomputes the HMAC-SHA256 with `RAZORPAY_KEY_SECRET`. Only if it matches is the payment marked `paid` and the `Enrollment` created. Anything else returns an error and enrolls nobody.

Without keys, checkout returns a clear "payments not configured" error. There is no fake success path. Free courses (price `0`) enroll directly.

## 4. API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Courses (public) | `GET /api/courses?search=&category=&level=&sort=price_asc\|price_desc\|rating\|popular`, `GET /api/courses/categories`, `GET /api/courses/:idOrSlug` |
| Students | `GET/PUT /api/students/profile`, `PUT /api/students/password` |
| Enrollments | `GET /api/enrollments/mine`, `GET /api/enrollments/:courseId/content`, `POST /api/enrollments/:courseId/lessons/:lessonId` |
| Payments | `GET /api/payments/config`, `POST /api/payments/create-order`, `POST /api/payments/verify`, `POST /api/payments/webhook`, `GET /api/payments/mine` |
| Admin (role `admin`) | `/api/admin/stats`, `/courses` (CRUD), `/upload`, `/students`, `/enrollments`, `/payments`, `/messages` |
| Public forms | `POST /api/newsletter`, `POST /api/contact` |

Lesson videos and notes are stripped from public course responses (except lessons flagged *free preview*) and are only returned to enrolled students and admins.

## 5. Production build

```bash
cd client && npm run build          # outputs client/dist
cd ../server && NODE_ENV=production npm start
```
With `NODE_ENV=production` the Express server also serves `client/dist`, so one process hosts everything. Set `CLIENT_URL` to your real domain and use HTTPS. Uploaded thumbnails are saved to `server/uploads/`; on hosts with ephemeral disks, switch `middleware/upload.js` to cloud storage (S3 / Cloudinary) or paste image URLs instead.

## 6. Things to replace before launch
- Contact details and social links in `client/src/components/Footer.jsx` and `pages/Contact.jsx` are placeholders.
- Course ratings are **sample data** (flagged `isDemoRating` and shown with a "Demo" badge); testimonials on the home page are clearly marked samples. Replace with real reviews when you have them.
- Seed lessons have written notes but **no videos**. Add YouTube/Vimeo/mp4 URLs per lesson from *Admin > Courses > Edit*.
- Seed thumbnails are Unsplash image links; replace via the admin upload if you want your own artwork. If an image fails, a branded gradient is shown.
- Passwords are hashed with bcrypt; the JWT is kept in `localStorage` for simplicity. For stricter security, move it to an httpOnly cookie.

## 7. Not yet included (good next steps)
Password reset by email, email receipts, real course reviews, certificates, coupons, refunds, and automated tests.
