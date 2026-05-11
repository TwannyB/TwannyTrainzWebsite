// Footer — brand name, contact, disclaimer. Keep it clean and simple.
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-zinc-950 border-t border-zinc-800 section-padding py-12">
      <div className="container-max mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Brand block */}
          <div>
            <p className="text-white font-black text-xl tracking-tight mb-1">
              Twanny <span className="text-accent">Trainz</span>
            </p>
            <p className="text-gray-500 text-sm">
              Built by Antoine. Trained on the track.
            </p>
          </div>

          {/* Nav links */}
          <nav className="flex flex-wrap gap-6 text-sm text-gray-400">
            <a href="#about" className="hover:text-accent transition-colors">
              About
            </a>
            <a href="#plans" className="hover:text-accent transition-colors">
              Plans
            </a>
            <a href="#free-plan" className="hover:text-accent transition-colors">
              Free Plan
            </a>
            <a href="#faq" className="hover:text-accent transition-colors">
              FAQ
            </a>
          </nav>

          {/* Contact — replace with a real email address when ready */}
          <div className="text-sm text-gray-500">
            <p className="font-semibold text-gray-300 mb-1">Contact</p>
            {/* ⬇️ Replace this with your real email address */}
            <a
              href="mailto:antoinecpbrown.biz@gmail.com"
              className="hover:text-accent transition-colors"
            >
              antoinecpbrown.biz@gmail.com
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-zinc-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© {year} Twanny Trainz. All rights reserved.</p>
          {/* Legal disclaimer — important for fitness businesses */}
          <p className="text-center sm:text-right max-w-sm">
            The content on this site is for fitness and educational purposes only.
            It is not medical advice. Consult a qualified professional before
            starting any new training or nutrition program.
          </p>
        </div>
      </div>
    </footer>
  );
}
