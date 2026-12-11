const sizes = { sm: "size-10 text-sm", md: "size-12 text-base", lg: "size-24 text-3xl" };

export default function Avatar({ user, size = "md", online = false }) {
  const initials = user.fullName?.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  return (
    <span className="relative inline-block shrink-0">
      {user.profilePic ? (
        <img src={user.profilePic} alt="" className={`${sizes[size]} rounded-full object-cover`} />
      ) : (
        <span aria-hidden="true" className={`${sizes[size]} grid place-items-center rounded-full bg-accent/20 font-semibold text-indigo-300`}>
          {initials}
        </span>
      )}
      {online && <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-panel bg-online" />}
    </span>
  );
}
