"use client";

type Props = {
  title: string;
  description?: string;
};

export const EmptyState = ({ title, description }: Props) => {
  return (
    <div className="empty">
      <h4>{title}</h4>
      {description ? <p>{description}</p> : null}
    </div>
  );
};
