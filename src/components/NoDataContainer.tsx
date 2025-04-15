const NoDataContainer = ({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) => {
  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-lg mx-5 my-8">
      <div className="mb-4 text-foreground">{icon}</div>
      <div className="text-center">
        <p className="font-normal mb-2 text-foreground text-sm">{label}</p>
      </div>
    </div>
  );
};

export default NoDataContainer;
