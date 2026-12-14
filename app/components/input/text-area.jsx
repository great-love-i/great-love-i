import { useEffect, useRef, useState } from "react";
import { classes, cssProps } from "~/utils/style";
import styles from "./text-area.module.css";

export const TextArea = ({
  className = undefined,
  resize = "none",
  value,
  onChange,
  minRows = 1,
  maxRows = undefined,
  enterKeyHint = undefined,
  spellCheck = undefined,
  ...rest
}) => {
  const [rows, setRows] = useState(minRows);
  const [textareaDimensions, setTextareaDimensions] = useState(
    /** @type {{ lineHeight: number, paddingHeight: number } | undefined} */ (undefined),
  );
  const textareaRef = useRef(/** @type {HTMLTextAreaElement | null} */ (null));

  useEffect(() => {
    const style = getComputedStyle(textareaRef.current);
    // Computed line-height can be "normal". Fall back to 1.6 of font size.
    const lineHeight = parseInt(style.lineHeight, 10) || (parseFloat(style.fontSize) || 16) * 1.6;
    const paddingHeight = parseInt(style.paddingTop, 10) + parseInt(style.paddingBottom, 10);
    setTextareaDimensions({ lineHeight, paddingHeight });
  }, []);

  const handleChange = (event) => {
    onChange(event);

    const { lineHeight, paddingHeight } = textareaDimensions;
    const previousRows = event.target.rows;
    event.target.rows = minRows;

    const currentRows = ~~((event.target.scrollHeight - paddingHeight) / lineHeight);

    if (currentRows === previousRows) {
      event.target.rows = currentRows;
    }

    if (maxRows && currentRows >= maxRows) {
      event.target.rows = maxRows;
      event.target.scrollTop = event.target.scrollHeight;
    }

    setRows(maxRows && currentRows > maxRows ? maxRows : currentRows);
  };

  return (
    <textarea
      className={classes(styles.textarea, className)}
      ref={textareaRef}
      onChange={handleChange}
      style={cssProps({ resize })}
      rows={rows}
      value={value}
      enterKeyHint={enterKeyHint}
      spellCheck={spellCheck}
      {...rest}
    />
  );
};
