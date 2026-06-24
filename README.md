# AURA STUDIO

**Engineer the Void.**

A premium e-commerce frontend built to showcase high-end, audiophile-grade audio equipment. The interface focuses on high-performance web graphics, featuring a custom 3D spatial engine, fluid micro-interactions, and a bespoke design system.

## 🛠 Tech Stack

* **Framework:** React + Vite
* **Styling:** Tailwind CSS
* **Animations:** Framer Motion
* **3D Rendering:** Spline (`@splinetool/react-spline`)
* **State Management:** React Context API (Cart functionality)
* **Routing:** React Router DOM

## ✨ Core Features

* **Spatial Hero Section:** Integrates a lightweight WebGL Spline model, optimized with React `Suspense` and `lazy()` to eliminate main-thread blocking and load stutter.
* **Holographic Projection Engine:** A dynamic UI theming system that allows the user to modulate the global CSS accent colors (Obsidian Violet, Abyssal Blue, etc.) in real-time.
* **Cinematic Routing & Reveal:** Utilizes Framer Motion's `useInView` and `useScroll` for hardware-accelerated scroll animations, staggered bento grids, and custom easing curves.
* **Global Cart State:** Implements a stable Context API architecture to handle product dispatch and cart memory without re-render infinite loops.

## 🚀 Local Development

To run this project locally:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/NEOoo3/AURA-STUDIO---web-build.git](https://github.com/NEOoo3/AURA-STUDIO---web-build.git)

  Navigate to the directory:

Bash
cd AURA-STUDIO---web-build
Install dependencies:

Bash
npm install
Start the development server:

Bash
npm run dev
🌐 Live Preview
Currently deployed and hosted via Vercel.
https://aura-studio-indol.vercel.app/
