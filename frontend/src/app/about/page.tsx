import Image from 'next/image';

const teamMembers = [
  // ── Project Lead ──
  {
    id: 0,
    name: "Md. Mohoiminul Islam Chowdhury Sohol",
   
    university: "Project Manager at BrainStation 23",
    image: "/logos/sohol bhai.jpeg", // ⚠️ Update with correct path
    isLead: true,
  },
  // ── Other Members ──
  {
    id: 1,
    name: "Nishat Tasneem",
    role: "Frontend Developer",
    university: "BUP, ICT Graduate",
    image: "/logos/nishat.jpeg",
  },
  {
    id: 2,
    name: "Fabiha Tasnim",
    role: "Backend Developer",
    university: "BUP, ICT Graduate",
    image: "/logos/fabiha.png",
  },
  {
    id: 3,
    name: "Lobib Wasef",
    role: "Data Analyst",
    university: "BUP, ICT Graduate",
    image: "/logos/lobib.jpeg",
  },
  {
    id: 4,
    name: "Sadia Afrin Nirjhor",
    role: "Database Manager",
    university: "BUP, ICT Graduate",
    image: "/logos/nirjhor.jpeg",
  },
  {
    id: 5,
    name: "Umme Farhana Sumaiya",
    role: "AI/ML Specialist",
    university: "BUP, ICT Graduate",
    image: "/logos/sumaiya.jpeg",
  },
  {
    id: 6,
    name: "Anonna Tanjum",
    role: "QA Engineer",
    university: "BUP, ICT Graduate",
    image: "/logos/anonna.jpeg",
  },
];

export default function AboutUsPage() {
  // Separate lead from rest
  const lead = teamMembers.find(m => m.isLead);
  const otherMembers = teamMembers.filter(m => !m.isLead);

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-6 text-center">About Us</h1>

        <div className="prose dark:prose-invert max-w-none space-y-6 text-slate-600 dark:text-slate-300 mb-8">
          <p className="text-lg leading-relaxed">
            <strong>MOBI DEALS</strong> is your ultimate destination to track and compare the latest tech prices in Bangladesh. We understand how crucial it is to get accurate and up-to-date pricing for smartphones, laptops, and PC components before making a purchase.
          </p>
          <p className="leading-relaxed">
            Our platform fetches verified data daily from top Bangladeshi retailers like StarTech to ensure accuracy and reliability. We aim to empower tech enthusiasts, casual buyers, and professionals by bringing all tech deals and specifications under one roof, saving both time and money.
          </p>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mt-8">Our Mission</h2>
          <p className="leading-relaxed">
            To provide transparent, unbiased, and real-time tech pricing information to Bangladeshi consumers, making tech shopping easier and more accessible.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-12 text-center max-w-3xl mx-auto">
          <p className="text-xs text-slate-600 leading-relaxed">
            We are a passionate team of students from the <strong>Bangladesh University of Professionals (BUP)</strong>, studying in the <strong>Department of Information and Communication Technology (ICT)</strong>. MobiDeal is our collaborative initiative to build Bangladesh&apos;s smartest phone price comparison platform, combining our academic knowledge and technical expertise to bring the best value to users.
          </p>
        </div>

        <div className="border-t border-slate-200 pt-12">
          <h2 className="text-xl font-black text-slate-800 mb-8 text-center tracking-tight">Meet Our Team</h2>

          {/* ── Project Lead – Centered ── */}
          {lead && (
            <div className="flex justify-center mb-10">
              <div className="max-w-xs w-full bg-white p-6 rounded-2xl border-2 border-teal-400 dark:border-teal-600 shadow-lg flex flex-col items-center text-center transition-all hover:shadow-xl ring-2 ring-teal-500/20 dark:ring-teal-400/20">
                <div className="w-24 h-24 mb-4 rounded-full overflow-hidden border-4 border-teal-500 dark:border-teal-400 relative bg-slate-50">
                  <Image
                    src={lead.image}
                    alt={lead.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 px-3 py-0.5 rounded-full mb-2 border border-teal-200 dark:border-teal-800">
                  ⭐ Project Lead
                </span>
                <h3 className="font-extrabold text-base text-teal-700 dark:text-teal-400 tracking-tight mb-0.5">
                  {lead.name}
                </h3>
                <span className="font-bold text-xs uppercase tracking-wider text-teal-800 dark:text-teal-300 block mb-2">
                  {lead.role}
                </span>
                <span className="font-medium text-[10px] px-3 py-1 rounded-full border bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800 uppercase tracking-wider">
                  {lead.university}
                </span>
              </div>
            </div>
          )}

          {/* ── Other Team Members – Grid ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {otherMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center group hover:shadow-md transition-shadow"
              >
                <div className="w-20 h-20 mb-4 rounded-full overflow-hidden border-2 border-slate-100 relative bg-slate-50">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="80px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <h3 className="font-extrabold text-xs text-slate-800 tracking-tight mb-0.5">{member.name}</h3>
                <span className="font-bold text-[10px] text-teal-900 uppercase tracking-wider block mb-2">{member.role}</span>
                <span className="font-medium text-[9px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200 uppercase tracking-wider">{member.university}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}