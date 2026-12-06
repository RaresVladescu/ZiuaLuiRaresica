export default function MissionLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-8 sm:px-6 md:pb-16 md:pt-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="w-full max-w-xs">
          <div className="skeleton h-3 w-24 rounded-full" />
          <div className="skeleton mt-4 h-9 w-56 rounded-xl" />
        </div>
        <div className="skeleton h-16 w-28 rounded-2xl" />
      </div>
      <div className="skeleton h-[26rem] w-full rounded-4xl" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="skeleton h-20 rounded-3xl" />
        <div className="skeleton h-20 rounded-3xl" />
      </div>
    </div>
  );
}
