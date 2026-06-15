/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class", // 👈 এই লাইনটি একদম নিখুঁতভাবে এই বানানে আছে কিনা চেক করো ভাই!
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // লাইট মোড: ইমেজের মতো সলিড ডার্ক গ্রীন-ব্লু থিম
          primary: "#024C3E",   
          primaryHover: "#013A2F",
          bgLight: "#F8FAFC",   
          chipBg: "#EBF2FE",    
          chipText: "#1E3A8A",  
          
          // ডার্ক মোড: পিওর ব্ল্যাক + লাইট ব্লু
          darkBg: "#0B0F19",    
          darkCard: "#161F30",  
          lightBlue: "#38BDF8", 
          blueHover: "#0EA5E9",
        },
      },
    },
  },
  plugins: [],
};