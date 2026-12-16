interface TitleTagProps {
  fill?: string;
  className?: string;
}

const TitleTag = ({ fill = '#6AC55C', className }: TitleTagProps) => {
  return (
    <svg viewBox="0 0 268 137" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path
        d="M264.821 104.262L67.0645 134.768L21.3604 114.035L13.8262 65.1904L51.3555 32.9268L249.112 2.42188L264.821 104.262ZM45.3535 76.4541C40.6572 76.4541 36.8498 80.2607 36.8496 84.957C36.8496 89.6535 40.6571 93.4609 45.3535 93.4609C50.05 93.4609 53.8574 89.6535 53.8574 84.957C53.8573 80.2607 50.0499 76.4541 45.3535 76.4541Z"
        fill={fill}
        stroke-width="4.24681"
        stroke="black"
      />
      <path
        d="M3.82227 99.4645L4.90782 92.6798C5.50556 88.944 7.15857 85.4567 9.67213 82.629C12.3763 79.5868 15.9503 77.4495 19.9099 76.5068L20.1898 76.4401C22.9223 75.7895 25.7584 75.7002 28.5264 76.1774L29.0156 76.2618C35.286 77.3429 40.8365 80.9538 44.3661 86.2481L44.8401 86.9591"
        stroke-width="7.64426"
        stroke-linecap="round"
        stroke="white"
      />
    </svg>
  );
};

export default TitleTag;
