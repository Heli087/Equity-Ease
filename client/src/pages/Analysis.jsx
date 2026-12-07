import React, { useState } from 'react';
import api from '../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Search, Loader } from 'lucide-react';
import TradingViewWidget from '../components/TradingViewWidget';

const USD_TO_INR = 83.5;

const Analysis = () => {
    const [query, setQuery] = useState('');
    const [stockData, setStockData] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [range, setRange] = useState('1mo');
    const [dataWarning, setDataWarning] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query) return;

        setLoading(true);
        setError(null);
        setStockData(null);
        setHistory([]);

        try {
            const priceRes = await api.get(`/market/price/${query}`);
            setStockData(priceRes.data);
        } catch (err) {
            console.error(err);
            setError('Stock not found or API error');
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        const fetchHistory = async () => {
            if (!stockData || !stockData.symbol) return;

            try {
                const historyRes = await api.get(`/market/history/${stockData.symbol}?range=${range}`);
                const data = historyRes.data;
                setHistory(data);

                let expectedDays = 20;
                if (range === '3mo') expectedDays = 60;
                if (range === '1y') expectedDays = 200;
                if (range === '3y') expectedDays = 600;

                if (data.length < expectedDays && data.length > 0) {
                    setDataWarning(`Only ${data.length} days of data available (Listed recently?)`);
                } else {
                    setDataWarning(null);
                }
            } catch (err) {
                console.error("Failed to fetch history range", err);
            }
        };

        fetchHistory();
    }, [range, stockData?.symbol]);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Stock Analysis
            </h1>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-8">
                <form onSubmit={handleSearch} className="relative">
                    <input
                        type="text"
                        placeholder="Enter Stock Symbol (e.g. AAPL, TSLA)"
                        className="w-full p-4 pl-12 text-lg border rounded-lg dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-blue-500"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <Search className="absolute left-4 top-5 text-gray-400" size={24} />
                    <button
                        type="submit"
                        className="absolute right-3 top-3 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
                    >
                        Analyze
                    </button>
                </form>
            </div>

            {loading && (
                <div className="flex justify-center py-12">
                    <Loader className="animate-spin text-blue-600" size={48} />
                </div>
            )}

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6">
                    {error}
                </div>
            )}

            {stockData && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Key Stats */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {stockData.symbol}
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400">Current Price</p>
                            </div>

                            <div className={`text-right ${stockData.percentChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                <p className="text-3xl font-bold">
                                    ₹{(stockData.price * USD_TO_INR).toFixed(2)}
                                </p>
                                <p className="font-medium flex items-center justify-end">
                                    {stockData.percentChange >= 0 ? '+' : ''}
                                    {stockData.percentChange.toFixed(2)}%
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-4">

                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Change</span>
                                <span className={`font-medium ${stockData.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {stockData.change >= 0 ? '+' : ''}
                                    ₹{(stockData.change * USD_TO_INR).toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Prev Close</span>
                                <span className="font-medium text-gray-900 dark:text-white">
                                    ₹{((stockData.price - stockData.change) * USD_TO_INR).toFixed(2)}
                                </span>
                            </div>

                            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                <div className="grid grid-cols-2 gap-4">

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">24h High</p>
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            ₹{stockData.dayHigh ? (stockData.dayHigh * USD_TO_INR).toFixed(2) : 'N/A'}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">24h Low</p>
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            ₹{stockData.dayLow ? (stockData.dayLow * USD_TO_INR).toFixed(2) : 'N/A'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">52W High</p>
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            ₹{stockData.yearHigh ? (stockData.yearHigh * USD_TO_INR).toFixed(2) : 'N/A'}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">52W Low</p>
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            ₹{stockData.yearLow ? (stockData.yearLow * USD_TO_INR).toFixed(2) : 'N/A'}
                                        </p>
                                    </div>

                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow relative h-[600px]">
                        <TradingViewWidget symbol={stockData.symbol} theme="light" />
                    </div>

                </div>
            )}
        </div>
    );
};

export default Analysis;