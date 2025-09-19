type MarqueeProps = {
    texts: string[];
  };
  
  const Marquee: React.FC<MarqueeProps> = ({ texts }) => {
    const renderTexts = () =>
      texts.map((text, index) => (
        <span key={index} className="inline-block px-8 text-lg text-black">
          {text}
        </span>
      ));
  
    return (
      <div className="hidden sm:block overflow-hidden whitespace-nowrap w-[400px] bg-[#fff] py-2 border-2 rounded-lg shadow-lg">
        <div className="inline-block animate-marquee">
          {renderTexts()}
          {renderTexts()} {/* DUPLICA PRA LOOP INFINITO SUAVE */}
        </div>
      </div>
    );
  };
  
  export default Marquee;
  