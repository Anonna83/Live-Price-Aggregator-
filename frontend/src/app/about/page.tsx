export default function AboutUsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 min-h-screen">
      <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-6 text-center">About Us</h1>
      
      <div className="prose dark:prose-invert max-w-none space-y-6 text-slate-600 dark:text-slate-300">
        <p className="text-lg leading-relaxed">
          <strong>TechPrice BD</strong> is your ultimate destination to track and compare the latest tech prices in Bangladesh. We understand how crucial it is to get accurate and up-to-date pricing for smartphones, laptops, and PC components before making a purchase.
        </p>
        
        <p className="leading-relaxed">
          Our platform fetches verified data daily from top Bangladeshi retailers like StarTech to ensure accuracy and reliability. We aim to empower tech enthusiasts, casual buyers, and professionals by bringing all tech deals and specifications under one roof, saving both time and money.
        </p>

        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mt-8">Our Mission</h2>
        <p className="leading-relaxed">
          To provide transparent, unbiased, and real-time tech pricing information to Bangladeshi consumers, making tech shopping easier and more accessible.
        </p>
      </div>
    </div>
  );
}