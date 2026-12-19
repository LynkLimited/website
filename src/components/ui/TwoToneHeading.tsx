export function TwoToneHeading({
  as: Tag = 'h2',
  lead,
  rest,
  id,
  reveal = false,
  tone = 'light',
  className = '',
}: {
  as?: 'h1' | 'h2';
  lead: string;
  rest?: string;
  id?: string;
  reveal?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const size = Tag === 'h1' ? 'text-hero' : 'text-section';
  const leadTone = tone === 'dark' ? 'text-white' : 'text-ink';
  return (
    <Tag
      id={id}
      data-reveal={reveal ? 'words' : undefined}
      className={`${size} ${leadTone} font-medium ${className}`}
    >
      {lead}
      {rest ? (
        <>
          {' '}
          <span className={tone === 'light' ? 'text-muted' : 'text-green-200'}>{rest}</span>
        </>
      ) : null}
    </Tag>
  );
}
