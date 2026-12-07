import { convertToINR, formatINR } from '../utils/currency';
import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Plus, Trash2, RefreshCw } from 'lucide-react';

const Portfolio = () => {
    const [portfolios, setPortfolios] = useState([]);
    const [selectedPortfolio, setSelectedPortfolio] = useState(null);
    const [loading, setLoading] = useState(true);
    const [newPortfolioName, setNewPortfolioName] = useState('');
    const [holdings, setHoldings] = useState([]);

    // Forms
    const [showAddStock, setShowAddStock] = useState(false);
    const [stockForm, setStockForm] = useState({ symbol: '', quantity: '', price: '' });
    const [sellForm, setSellForm] = useState({ symbol: '', quantity: '', price: '', maxQuantity: 0 });

    const fetchPortfolios = async () => {
        try {
            const { data } = await api.get('/portfolio');
            setPortfolios(data);
            if (data.length > 0 && !selectedPortfolio) {
                // Select first by default
                handleSelectPortfolio(data[0].id);
            } else if (data.length === 0) {
                setLoading(false);
            }
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPortfolios();
    }, []);

    const handleSelectPortfolio = async (id) => {
        setLoading(true);
        try {
            const { data } = await api.get(`/portfolio/${id}`);
            setSelectedPortfolio(data);
            setHoldings(data.holdings || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePortfolio = async (e) => {
        e.preventDefault();
        try {
            await api.post('/portfolio', { name: newPortfolioName });
            setNewPortfolioName('');
            fetchPortfolios();
        } catch (err) {
            alert('Failed to create portfolio');
        }
    };

    const handleAddStock = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/portfolio/${selectedPortfolio.id}/holdings`, stockForm);
            setShowAddStock(false);
            setStockForm({ symbol: '', quantity: '', price: '' });
            handleSelectPortfolio(selectedPortfolio.id); // Refresh
        } catch (err) {
            alert('Failed to add stock');
        }
    };

    const initiateSell = (holding) => {
        setSellForm({
            symbol: holding.symbol,
            quantity: holding.quantity, // Default to all
            price: holding.currentPrice,
            maxQuantity: holding.quantity
        });
        setShowAddStock(false); // Close add form if open
    };

    const handleConfirmSell = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/portfolio/${selectedPortfolio.id}/holdings/${sellForm.symbol}/sell`, {
                quantity: sellForm.quantity,
                price: sellForm.price
            });
            setSellForm({ symbol: '', quantity: '', price: '', maxQuantity: 0 });
            handleSelectPortfolio(selectedPortfolio.id);
        } catch (err) {
            alert('Failed to sell stock');
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row gap-6">

                {/* Sidebar: Portfolio List */}
                <div className="w-full md:w-1/4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow h-fit">
                    <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Portfolios</h2>
                    <form onSubmit={handleCreatePortfolio} className="mb-4 flex gap-2">
                        <input
                            type="text"
                            placeholder="New Name"
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                            value={newPortfolioName}
                            onChange={(e) => setNewPortfolioName(e.target.value)}
                            required
                        />
                        <button type="submit" className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"><Plus size={20} /></button>
                    </form>
                    <ul className="space-y-2">
                        {portfolios.map(p => (
                            <li
                                key={p.id}
                                onClick={() => handleSelectPortfolio(p.id)}
                                className={`cursor-pointer p-2 rounded ${selectedPortfolio?.id === p.id ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                            >
                                {p.name}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Main Content: Holdings */}
                <div className="w-full md:w-3/4">
                    {selectedPortfolio ? (
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedPortfolio.name}</h2>
                                    <p className="text-gray-500 dark:text-gray-400">Total Value: {formatINR(convertToINR(selectedPortfolio.totalValue))}</p>
                                </div>
                                <button
                                    onClick={() => setShowAddStock(!showAddStock)}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
                                >
                                    <Plus size={18} /> Add Stock
                                </button>
                            </div>

                            {/* Add Stock Form */}
                            {showAddStock && (
                                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Add Stock to Portfolio</h3>

                                    {/* Step 1: Search */}
                                    <div className="flex gap-2 mb-4">
                                        <input
                                            type="text"
                                            placeholder="Search Symbol (e.g. AAPL)"
                                            className="flex-1 p-2 border rounded dark:bg-gray-600 dark:text-white"
                                            value={stockForm.symbol}
                                            onChange={(e) => setStockForm({ ...stockForm, symbol: e.target.value.toUpperCase() })}
                                        />
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                if (!stockForm.symbol) return;
                                                try {
                                                    setLoading(true);
                                                    const { data } = await api.get(`/market/price/${stockForm.symbol}`);
                                                    setStockForm(prev => ({ ...prev, price: data.price, currentPrice: data.price }));
                                                    // Allow user to proceed
                                                } catch (err) {
                                                    alert('Stock not found!');
                                                    setStockForm(prev => ({ ...prev, price: '', currentPrice: null }));
                                                } finally {
                                                    setLoading(false);
                                                }
                                            }}
                                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                        >
                                            Verify
                                        </button>
                                    </div>

                                    {/* Step 2: Confirm & Add */}
                                    {stockForm.currentPrice && (
                                        <form onSubmit={handleAddStock} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end animate-fade-in">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity</label>
                                                <input
                                                    type="number"
                                                    value={stockForm.quantity}
                                                    onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
                                                    className="w-full p-2 border rounded dark:bg-gray-600 dark:text-white"
                                                    required
                                                    min="0.01"
                                                    step="0.01"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Buy Price ($)</label>
                                                <input
                                                    type="number"
                                                    value={stockForm.price}
                                                    onChange={(e) => setStockForm({ ...stockForm, price: e.target.value })}
                                                    className="w-full p-2 border rounded dark:bg-gray-600 dark:text-white"
                                                    required
                                                    step="0.01"
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <button type="submit" className="flex-1 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700">Confirm Add</button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowAddStock(false);
                                                        setStockForm({ symbol: '', quantity: '', price: '' });
                                                    }}
                                                    className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                            <div className="col-span-full text-sm text-green-600 dark:text-green-400">
                                                Current Market Price: {formatINR(convertToINR(stockForm.currentPrice))}
                                            </div>
                                        </form>
                                    )}
                                </div>
                            )}

                            {/* Sell Stock Form */}
                            {sellForm.symbol && (
                                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                                    <h3 className="text-lg font-medium text-red-800 dark:text-red-300 mb-4">Sell {sellForm.symbol}</h3>
                                    <form onSubmit={handleConfirmSell} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end animate-fade-in">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity (Max: {sellForm.maxQuantity})</label>
                                            <input
                                                type="number"
                                                value={sellForm.quantity}
                                                onChange={(e) => setSellForm({ ...sellForm, quantity: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-600 dark:text-white"
                                                required
                                                min="0.01"
                                                max={sellForm.maxQuantity}
                                                step="0.01"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sell Price ($)</label>
                                            <input
                                                type="number"
                                                value={sellForm.price}
                                                onChange={(e) => setSellForm({ ...sellForm, price: e.target.value })}
                                                className="w-full p-2 border rounded dark:bg-gray-600 dark:text-white"
                                                required
                                                step="0.01"
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button type="submit" className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700">Confirm Sell</button>
                                            <button
                                                type="button"
                                                onClick={() => setSellForm({ symbol: '', quantity: '', price: '', maxQuantity: 0 })}
                                                className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                        <div className="col-span-full text-sm text-red-600 dark:text-red-400">
                                            Estimated Total: {formatINR(convertToINR(sellForm.quantity * sellForm.price))}
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* Holdings Table */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Symbol</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Qty</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Avg Price</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Current</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-900 dark:text-white uppercase tracking-wider">Value</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">G/L</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {holdings.map((h) => (
                                            <tr key={h.id}>
                                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">{h.symbol}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-500 dark:text-gray-300">{h.quantity}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-500 dark:text-gray-300">{formatINR(convertToINR(h.averageBuyPrice))}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-500 dark:text-gray-300">{formatINR(convertToINR(h.currentPrice))}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 dark:text-white font-medium">{formatINR(convertToINR(h.currentValue))}</td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-right font-medium ${h.gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {h.gainLoss >= 0 ? '+' : ''}{h.gainLossPercent.toFixed(2)}%
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button
                                                        onClick={() => initiateSell(h)}
                                                        className="text-red-600 hover:text-red-900 dark:hover:text-red-400"
                                                    >
                                                        Sell
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {holdings.length === 0 && (
                                            <tr>
                                                <td colSpan="7" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">No holdings found. Add a stock to get started.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                            Select or create a portfolio to view details.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Portfolio;
