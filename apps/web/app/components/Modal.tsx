import type { ReactNode } from "react";

export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-70 flex bg-black/50 items-center justify-center p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl 
         bg-cream p-5 shadow-xl"
      >
        <header className="mb-5 flex items-center justify-between border-b pb-4">
          <h2 id="modal-title" className="text-xl font-semibold">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-2xl text-gray-500 hover:text-gray-900"
          >
            &times;
          </button>
        </header>

        {children}
      </section>
    </div>
  );
}

