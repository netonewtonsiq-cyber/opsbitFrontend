export default function ButtonFastAccess({
  isSelected,
  icon,
  title,
  onClick = () => {},
}: {
  isSelected: boolean;
  icon: React.ReactNode;
  title: string;
  onClick?: () => void;
}) {
  return (
    <button
      className={`min-w-[15%] rounded-2xl p-4 text-left text-teal-600 flex flex-col justify-between h-[124px] cursor-pointer border border-gray-200 ${
        isSelected ? 'w-[66%] lg:w-auto lg:flex-1 text-white bg-teal-700' : 'flex-1  bg-white'
      }`}
      title={title}
      onClick={onClick}
    >
      {icon}
      <div>
        <p className={`text-lg font-medium leading-none ${!isSelected && 'text-neutral-900'}`}>
          {title.split(' ')[0]}
          <br />
          {title.split(' ')[1]}
        </p>
      </div>
    </button>
  );
}
