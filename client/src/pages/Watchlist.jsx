import { convertToINR, formatINR } from '../utils/currency';
import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Trash2, Search, Bell, TrendingUp, TrendingDown } from 'lucide-react';

const Watchlist = () => {
    const [watchlist, setWatchlist] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAlertModal, setShowAlertModal] = useState(false);
    const [alertForm, setAlertForm] = useState({ symbol: '', targetPrice: '', condition: 'ABOVE' });

    // 🔥 INR Conversion
    const convertToINR = (usd) => usd * 83;

    const formatINR = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount);
    };

    const handleCreateAlert = async (e) => {
        e.preventDefault();
        try {
            await api.post('/alerts', alertForm);
            alert('Alert set successfully!');
            setShowAlertModal(false);
        } catch (err) {
            alert('Failed to set alert');
        }
    };

    const fetchWatchlist = async () => {
        try {
            const { data } = await api.get('/watchlist');
            setWatchlist(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWatchlist();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (searchQuery.length > 0) {
            setSearchResults(null);
            try {
                const { data } = await api.get(`/market/price/${searchQuery}`);
                if (data && data.price) {
                    setSearchResults(data);
                } else {
                    setSearchResults({ error: 'Stock not found' });
                }
            } catch (err) {
                setSearchResults({ error: 'Stock not found or invalid symbol' });
            }
        }
    };

    const addToWatchlist = async () => {
        if (!searchResults || searchResults.error) return;
        try {
            await api.post('/watchlist', { symbol: searchResults.symbol });
            setSearchQuery('');
            setSearchResults(null);
            fetchWatchlist();
        } catch (err) {
            alert('Failed to add to watchlist');
        }
    };

    const removeFromWatchlist = async (symbol) => {
        try {
            await api.delete(`/watchlist/${symbol}`);
            fetchWatchlist();
        } catch (err) {
            alert('Failed to remove');
        }
    };

    if (loading) return <div className="p-8 text-center dark:text-gray-300">Loading Watchlist...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Watchlist</h1>

            <div className="flex flex-col md:flex-row gap-6">

                {/* Search */}
                <div className="w-full md:w-1/3 bg-white dark:bg-gray-800 p-6 rounded-lg shadow h-fit">
                    <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Add Stock</h2>

                    <form onSubmit={handleSearch} className="mb-4 relative">
                        <input
                            type="text"
                            placeholder="Search Symbol (e.g. AAPL)"
                            className="w-full p-2 pl-10 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <button type="submit" className="mt-2 w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                            Search
                        </button>
                    </form>

                    {searchResults && !searchResults.error && (
                        <div className="border rounded p-4 bg-gray-50 dark:bg-gray-700">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-gray-900 dark:text-white">{searchResults.symbol}</span>
                                <span className="font-medium text-gray-900 dark:text-white">
                                    {formatINR(convertToINR(searchResults.price))}
                                </span>
                            </div>

                            <button
                                onClick={addToWatchlist}
                                className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
                            >
                                Add to Watchlist
                            </button>
                        </div>
                    )}
                </div>

                {/* List */}
                <div className="w-full md:w-2/3">
                    <div className="bg-white dark:bg-gray-800 shadow rounded-md">
                        <ul>
                            {watchlist.map((item) => (
                                <li key={item.symbol} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700">

                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">{item.symbol}</p>
                                    </div>

                                    <div className="text-right">
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            {formatINR(convertToINR(item.price))}
                                        </p>

                                        <p className={`${item.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {item.percentChange}%
                                        </p>
                                    </div>

                                    <button onClick={() => removeFromWatchlist(item.symbol)}>
                                        <Trash2 />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Watchlist;