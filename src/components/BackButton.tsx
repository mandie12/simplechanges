import { ArrowLeftFromLine } from "lucide-react";
import { useRouter } from "next/navigation";

type BackButtonType = {
  backToURL: string;
  label?: string;
};

const BackButton = (props: BackButtonType) => {
  const router = useRouter();
  const { backToURL, label } = props;

  const handleBackButton = () => router.push(`/${backToURL}`);

  return (
    <button
      onClick={handleBackButton}
      className="relative z-10 flex items-center justify-center bg-white py-2 px-4 m-4 rounded-md shadow-sm cursor-pointer border border-input text-sm font-medium"
    >
      <ArrowLeftFromLine className="pr-2 mr-2" />
      {label}
    </button>
  );
};

export default BackButton;
