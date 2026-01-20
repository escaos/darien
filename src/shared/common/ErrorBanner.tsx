"use client";

type Props = {
  message: string;
  translate?: (key: string) => string;
};

export const ErrorBanner = ({ message, translate }: Props) => {
  const text = translate ? translate(message) : message;
  return (
    <div className="alert error" role="alert">
      <span>{text}</span>
    </div>
  );
};
