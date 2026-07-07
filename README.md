# ⏳ ChronosVault - Digital Time Capsule

A modern and interactive **Digital Time Capsule** web application built using **HTML, CSS, and JavaScript**.

ChronosVault allows users to create personal time capsules that remain locked until a chosen future date. Each capsule can contain a title, message, optional image, and privacy setting. The application automatically unlocks capsules when their countdown reaches zero.

---

## 📸 Preview

> Add screenshots of your project here.

Example:

```
README.md
assets/
 ├── home.png
 ├── create-capsule.png
 └── unlocked.png
```

Then use:

```md
## Home Screen

![Home](assets/home.png)

## Create Capsule

![Create](assets/create-capsule.png)

## Unlocked Capsule

![Unlocked](assets/unlocked.png)
```

---

## ✨ Features

- 🔒 Create future time capsules
- ⏳ Live countdown timer
- 🔓 Automatic unlocking when the target date is reached
- 📝 Edit locked capsules
- 🗑 Delete capsules
- 🌐 Public and Private capsule modes
- 🖼 Optional image attachments
- 🔍 Search capsules by title
- 🎯 Filter by:
  - All
  - Locked
  - Unlocked
  - Public
  - Private
- 📊 Dashboard statistics
- 🌙 Light/Dark mode
- 💾 LocalStorage data persistence
- 📱 Fully responsive UI
- 🛡 HTML escaping to prevent XSS attacks
- ⚠ Storage quota handling for image uploads

---

## 🛠 Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage API
- Google Fonts (Inter)

---

## 📂 Project Structure

```
ChronosVault/
│
├── index.html
├── styles.css
├── app.js
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/ChronosVault.git
```

### 2. Open the project

Simply open **index.html** in your browser.

No installation or dependencies are required.

---

## 📖 How It Works

1. Click **New Time Capsule**
2. Enter:
   - Title
   - Description
   - Unlock Date & Time
   - Privacy
   - Optional Image
3. Save the capsule.
4. The capsule remains locked until the countdown reaches zero.
5. Once unlocked, its contents become visible automatically.

---

## 💾 Data Storage

This project stores all capsules locally using the browser's **LocalStorage**.

Stored information includes:

- Title
- Description
- Unlock date
- Privacy setting
- Optional image
- Creation date

No server or database is required.

---

## 📸 Image Uploads

- Optional image attachments
- Maximum image size: **1 MB**
- Images are stored as Base64 in LocalStorage

---

## 🎨 UI Features

- Responsive layout
- Animated cards
- Blur effect for locked content
- Live countdown timer
- Statistics dashboard
- Modern modal interface
- Smooth transitions
- Dark Mode

---

## 📈 Future Improvements

- User authentication
- Cloud database support
- Email reminders
- Password-protected capsules
- Capsule sharing via links
- Video and audio attachments
- Export/Import capsules
- Categories and tags
- Calendar view
- Progressive Web App (PWA)

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push to GitHub

```bash
git push origin feature-name
```

5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Harshith Dupam**

---

⭐ If you found this project useful, consider giving it a star!
