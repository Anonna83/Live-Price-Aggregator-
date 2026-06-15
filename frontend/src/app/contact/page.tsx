import React from "react";
import Image from "next/image";

const teamMembers = [
  {
    id: 1,
    name:"Nishat Tasneem",
    role: "Frontend developer",
    university: "BUP, ICT Graduate",
    image: "/images/team/sakib.jpg", // public ফোল্ডার থেকে পাথ
  },
  {
    id: 2,
    name: "Fabiha Tasnim",
    role: "Backend Developer",
    university: "BUP, ICT Graduate",
    image: "/images/team/jannat.jpg",
  },
  {
    id: 3,
    name: "Lobib Wasef",
    role: "Data Analyst",
    university: "BUP, ICT Graduate",
    image: "/images/team/rakib.jpg",
  },
  {
    id: 4,
    name: "Sadia Afrin Nirjhor",
    role: "Database Manager",
    university: "BUP, ICT Graduate",
    image: "/images/team/sumaiya.jpg",
  },
  {
    id: 5,
    name: "Umme Farhana Sumaiya",
    role: "AI/ML Specialist",
    university: "BUP, ICT Graduate",
    image: "/images/team/farhan.jpg",
  },
  {
    id: 6,
    name: "Anonna Tanjum",
    role: "QA Engineer",
    university: "BUP, ICT Graduate",
    image: "/images/team/nusrat.jpg",
  },
];

export default function ContactPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* পরিচিতিমূলক বিবরণ */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-12 text-center max-w-3xl mx-auto">
          <h2 className="text-xl font-black text-slate-900 mb-3 tracking-tight">About Us</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            We are a passionate team of students from the <strong>Bangladesh University of Professionals (BUP)</strong>, 
            studying in the <strong>Department of Information and Communication Technology (ICT)</strong>. 
            MobiDeal is our collaborative initiative to build Bangladesh&apos;s smartest phone price comparison platform, 
            combining our academic knowledge and technical expertise to bring the best value to users.
          </p>
        </div>

        {/* ব্র্যানস্টেশনস লোগো ও টাইটেল সেকশন */}
        <div className="flex flex-col items-center justify-center mb-12">
          <div className="bg-white px-8 py-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex items-center justify-center">
            <Image 
              src="https://placehold.co/180x50/1e293b/ffffff?text=Branstations" 
              alt="Branstations Logo" 
              width={180} 
              height={50} 
              className="object-contain"
            />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Contact & Our Team</h1>
          <p className="text-[11px] text-slate-500 max-w-md text-center font-medium">
            Got questions, feedback, or business inquiries? Reach out to our dedicated team of ICT graduates.
          </p>
        </div>

        {/* কন্টাক্ট ইনফরমেশন */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <span className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider block mb-0.5">Email Address</span>
            <span className="font-black text-teal-600 text-sm mb-4">support@mobideal.com</span>
            
            <span className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider block mb-0.5">Helpline</span>
            <span className="font-black text-slate-800 text-xs">+880 1234-567890</span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <span className="font-extrabold text-slate-400 text-[9px] uppercase tracking-wider block mb-0.5">Location / Office</span>
            <span className="font-black text-slate-800 text-xs mb-1">Dhaka, Bangladesh 🇧🇩</span>
            <span className="font-semibold text-slate-500 text-[10px]">Powered by Branstations</span>
          </div>
        </div>

        {/* ৬ জনের টিম সেকশন */}
        <div className="border-t border-slate-200 pt-12">
          <h2 className="text-xl font-black text-slate-800 mb-8 text-center tracking-tight">Meet Our Team</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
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
                <span className="font-bold text-[10px] text-teal-600 uppercase tracking-wider block mb-2">{member.role}</span>
                <span className="font-medium text-[9px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200 uppercase tracking-wider">
                  {member.university}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}