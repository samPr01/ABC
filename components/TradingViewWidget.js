import { useEffect, useRef } from 'react';

export default function TradingViewWidget({ symbol }) {
  const containerRef = useRef();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.TradingView) {
      new window.TradingView.widget({
        autosize: true,
        symbol: `BINANCE:${symbol.toUpperCase()}USDT`,
        interval: "1",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        toolbar_bg: "#1f2937",
        enable_publishing: false,
        hide_top_toolbar: false,
        hide_legend: true,
        save_image: false,
        container_id: containerRef.current,
        height: 400,
        width: "100%"
      });
    }
  }, [symbol]);

  return (
    <div className="w-full h-96 bg-gray-700 rounded-lg overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
