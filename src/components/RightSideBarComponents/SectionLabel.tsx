import { ReactNode } from "react";

export const SectionLabel = ({
  label,
  subLabel,
  linkText,
  icon,
  clickFunction,
  hideTopBorder,
  css,
}: {
  label: string;
  subLabel?: string;
  linkText?: string;
  icon?: ReactNode;
  clickFunction?: () => void;
  hideTopBorder?: boolean;
  css?: string;
}) => {
  return (
    <>
      {hideTopBorder ? <></> : <hr className="border-border" />}

      <div
        className={`flex flex-row items-center justify-between pt-4 ${css?.length ? css : ""}`}
      >
        <div className="flex flex-row items-center">
          <p className="pl-4  text-xs font-semibold text-card-foreground">
            {label}
          </p>
          <p className="pl-1 text-xs  text-card-foreground">{subLabel}</p>
        </div>

        <div
          className="flex flex-row items-center pr-4 text-primary font-medium cursor-pointer"
          onClick={clickFunction}
        >
          {icon}
          <p className="pl-0.5 text-xs"> {linkText}</p>
        </div>
      </div>
    </>
  );
};
