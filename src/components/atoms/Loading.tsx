import styles from './Loading.module.css';

type LoadingProps = {
  text?: string;
};

const Loading = ({ text = 'Loading...' }: LoadingProps) => {
  return (
    <div className={styles.loading}>
      <div className={styles.spinner} />
      <span className={styles.text}>{text}</span>
    </div>
  );
};

export default Loading;