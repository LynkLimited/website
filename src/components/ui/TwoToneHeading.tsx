/**
 * A heading in two tones, each on its own line, so the colour change is always a line break.
 * Both lines balance (globals.css). The text content stays `lead + ' ' + rest`, which is what the
 * accessible name and the word-reveal script (`data-reveal="words"`, section h2 only) read.
 */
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
  // On dark, a soft white: green-200 was louder than the white lead and inverted the hierarchy.
  const restTone = tone === 'dark' ? 'text-green-50/65' : 'text-muted';
  // Section headings stop at 17em (816px at 48px) rather than running the full rail.
  const measure = Tag === 'h2' ? 'max-w-[17em]' : '';
  const classes = [size, leadTone, measure, 'font-medium', className].filter(Boolean).join(' ');
  return (
    <Tag id={id} data-reveal={reveal ? 'words' : undefined} className={classes}>
      <span className="block">{lead}</span>
      {rest ? (
        <>
          {' '}
          <span className={`block ${restTone}`}>{rest}</span>
        </>
      ) : null}
    </Tag>
  );
}
