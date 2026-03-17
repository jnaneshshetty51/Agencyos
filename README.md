# AgencyOS

AgencyOS is a comprehensive, all-in-one management platform designed specifically for agencies. It streamlines operations by integrating project management, billing, team attendance, and client relations into a single, cohesive dashboard.

## 🚀 Features

- **Project Management**: Track projects, tasks, and updates in real-time.
- **Billing & Invoices**: Manage quotations, invoices, and billing history seamlessly.
- **Attendance & Capacity**: Monitor team availability and manage workload effectively.
- **Client Portal**: Dedicated portal for clients to track progress and communicate.
- **Communication**: Built-in messaging and notifications to keep everyone aligned.
- **Executive Dashboard**: High-level insights into agency health and performance.
- **CRM & Intake**: Manage leads and incoming project requests.

## 🛠 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Database**: [Prisma](https://www.prisma.io/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)
- **Styling**: Tailwind CSS & Shadcn UI
- **Components**: Radix UI

## 🏁 Getting Started

### Prerequisites

- Node.js (Latest LTS)
- npm or yarn
- A PostgreSQL database (or any database supported by Prisma)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/jnaneshshetty51/Agencyos.git
   cd Agencyos
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add your connection strings and secrets (refer to `.env.example` if available).

4. **Initialize the Database**:
   ```bash
   npx prisma db push
   ```

5. **Run the development server**:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📄 License

This project is private and for internal use only.
