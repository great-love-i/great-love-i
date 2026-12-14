import { Text } from "~/components/text";
import { classes } from "~/utils/style";
import config from "~/config.json";
import styles from "./footer.module.css";

const currentYear = new Date().getFullYear();

export const Footer = ({ className = undefined }) => {
  return (
    <footer className={classes(styles.footer, className)}>
      <Text size="caption" align="center">
        <span className={styles.date} translate="no">{`© ${currentYear} ${config.name}.`}</span>
      </Text>
    </footer>
  );
};
