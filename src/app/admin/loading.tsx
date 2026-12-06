export default function AdminLoading() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pt-10">
        <div className="skeleton h-3 w-28 rounded-full" />
        <div className="skeleton mt-4 h-12 w-full max-w-md rounded-2xl" />
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-24 rounded-3xl" />
          ))}
        </div>
        <div className="skeleton mt-6 h-96 w-full rounded-3xl" />
      </div>
    </div>
  );
}
