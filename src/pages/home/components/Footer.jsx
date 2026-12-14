export default function Footer() {
  return (
    <footer className="pb-4">
      <div className="w-full px-16 divide-y divide-gray-200">
        <div className="flex flex-col-reverse justify-between pt-5 pb-4 border-t lg:flex-row bg-top border-black">
          <ul className="flex flex-col mb-3 space-y-2 lg:mb-0 sm:space-y-0 sm:space-x-5 sm:flex-row">
            <a
              href="/"
              className="text-md text-black transition-colors duration-300 hover:text-deep-purple-accent-400 font-semibold tracking-tight"
            >
              © 2026 Qanoun-AI.
            </a>
          </ul>
        </div>
      </div>
    </footer>
  );
}
