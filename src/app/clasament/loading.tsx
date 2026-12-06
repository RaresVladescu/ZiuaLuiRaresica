export default function LeaderboardLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-28 pt-8 sm:px-6 md:pb-16 md:pt-10">
      <div className="skeleton h-3 w-32 rounded-full" />
      <div className="skeleton mt-4 h-12 w-full max-w-xl rounded-2xl" />
      <div className="skeleton mt-3 h-4 w-full max-w-md rounded-full" />
      <div className="mt-6 grid grid-cols-3 gap-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="skeleton h-24 rounded-3xl" />
        ))}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="skeleton h-64 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
