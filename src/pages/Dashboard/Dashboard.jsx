import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Home/components/Navbar";
import { api } from "../../services/api";
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownRight, RefreshCw, PlusCircle, RotateCcw, AlertTriangle } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [rates, setRates] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  // Trade form states
  const [tradeAction, setTradeAction] = useState("buy"); // buy or sell
  const [selectedAsset, setSelectedAsset] = useState("BTC");
  const [tradeAmount, setTradeAmount] = useState("");
  const [tradeMode, setTradeMode] = useState("cash"); // cash (USD) or crypto (qty)
  const [tradeError, setTradeError] = useState("");
  const [tradeSuccess, setTradeSuccess] = useState("");
  const [tradeLoading, setTradeLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setSyncing(true);
      // Fetch user profile (which updates/gets balances)
      const profileData = await api.getProfile();
      setUser(profileData.user);

      // Fetch crypto rates
      const ratesData = await api.getRates();
      setRates(ratesData.rates || {});

      // Fetch transaction history
      const txData = await api.getTransactions();
      setTransactions(txData.transactions || []);
      setAuthError(false);
    } catch (err) {
      console.error("Dashboard load error:", err);
      // If unauthorized, redirect to signin
      if (!api.isAuthenticated()) {
        setAuthError(true);
      }
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (!api.isAuthenticated()) {
      setAuthError(true);
      setLoading(false);
      return;
    }

    fetchDashboardData();

    // Poll rates every 15 seconds to simulate real-time market movement
    const interval = setInterval(async () => {
      try {
        const ratesData = await api.getRates();
        setRates(ratesData.rates || {});
      } catch (e) {
        console.error("Failed to poll rates:", e);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleAddFunds = async () => {
    try {
      setTradeSuccess("");
      setTradeError("");
      const res = await api.addMockFunds(10000);
      setUser(res.user);
      setTradeSuccess("Successfully added $10,000.00 mock USD to your account!");
      // Refresh transaction ledger
      const txData = await api.getTransactions();
      setTransactions(txData.transactions || []);
    } catch (err) {
      setTradeError(err.message || "Failed to add funds.");
    }
  };

  const handleResetBalances = async () => {
    if (!window.confirm("Are you sure you want to reset your mock balances and transaction history?")) {
      return;
    }
    try {
      setTradeSuccess("");
      setTradeError("");
      const res = await api.resetBalances();
      setUser(res.user);
      setTradeSuccess("Balances and transaction ledger have been reset.");
      // Refresh transactions
      const txData = await api.getTransactions();
      setTransactions(txData.transactions || []);
    } catch (err) {
      setTradeError(err.message || "Failed to reset balances.");
    }
  };

  const handleExecuteTrade = async (e) => {
    e.preventDefault();
    setTradeError("");
    setTradeSuccess("");

    const parsedAmount = parseFloat(tradeAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setTradeError("Please enter a valid amount greater than zero.");
      return;
    }

    setTradeLoading(true);
    try {
      const res = await api.trade({
        action: tradeAction,
        cryptoId: selectedAsset,
        amount: parsedAmount,
        mode: tradeMode,
      });

      setTradeSuccess(res.message);
      setTradeAmount("");
      
      // Update local states
      setUser(res.user);
      
      // Refresh transaction ledger
      const txData = await api.getTransactions();
      setTransactions(txData.transactions || []);
    } catch (err) {
      setTradeError(err.message || "Failed to execute transaction.");
    } finally {
      setTradeLoading(false);
    }
  };

  // Calculate user net worth (Total USD cash + USD value of all cryptos)
  const calculateNetWorth = () => {
    if (!user || !rates) return 0;
    let total = user.balance || 0; // cash balance
    Object.keys(user.holdings || {}).forEach((cryptoId) => {
      const quantity = user.holdings[cryptoId] || 0;
      const rate = rates[cryptoId]?.price || 0;
      total += quantity * rate;
    });
    return total;
  };

  if (authError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans p-6 text-gray-900">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg text-center border border-gray-100">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-600">
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            You must be signed in to view the demo trading dashboard. Real-time simulators require user authorization.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate("/signin")}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full shadow-sm transition"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-full transition"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans text-gray-900">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium animate-pulse">Initializing Simulator & Fetching Live Market Data...</p>
        </div>
      </div>
    );
  }

  const netWorth = calculateNetWorth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 py-8 flex-1">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Simulator Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">
              Welcome back, <span className="font-semibold text-slate-700">{user?.email}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={fetchDashboardData}
              disabled={syncing}
              className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-slate-700 font-semibold rounded-full text-xs transition cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
              {syncing ? "Syncing..." : "Sync Market"}
            </button>
            <button
              onClick={handleAddFunds}
              className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-full text-xs transition cursor-pointer shadow-sm"
            >
              <PlusCircle size={14} />
              +$10,000 Cash
            </button>
            <button
              onClick={handleResetBalances}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-full text-xs transition cursor-pointer"
            >
              <RotateCcw size={14} />
              Reset Account
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        {tradeSuccess && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 flex items-start gap-3 shadow-sm">
            <span className="text-emerald-500 text-lg">✓</span>
            <div>
              <p className="font-bold">Transaction Success</p>
              <p className="text-xs text-emerald-700 mt-0.5">{tradeSuccess}</p>
            </div>
          </div>
        )}

        {tradeError && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800 flex items-start gap-3 shadow-sm">
            <span className="text-rose-500 text-lg">⚠️</span>
            <div>
              <p className="font-bold">Transaction Rejected</p>
              <p className="text-xs text-rose-700 mt-0.5">{tradeError}</p>
            </div>
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Financial Stats Left Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Net Worth Card */}
            <div className="bg-[#0052FF] text-white p-6 rounded-3xl shadow-md relative overflow-hidden flex flex-col justify-between min-h-[220px]">
              {/* Background gradient graphics */}
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
                <Wallet size={300} className="-mr-12 -mb-16" />
              </div>

              <div>
                <span className="text-xs font-semibold tracking-wider text-blue-100 uppercase">Simulated Net Worth (USD)</span>
                <h2 className="text-4xl sm:text-5xl font-extrabold mt-2 tracking-tight">
                  ${netWorth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>

              <div className="mt-8 flex justify-between items-end">
                <div className="flex gap-4">
                  <div>
                    <span className="block text-[10px] text-blue-200 uppercase font-semibold">USD Cash Cash</span>
                    <span className="text-lg font-bold">${user?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || "0.00"}</span>
                  </div>
                  <div className="border-l border-blue-400 pl-4">
                    <span className="block text-[10px] text-blue-200 uppercase font-semibold">Crypto Holdings Value</span>
                    <span className="text-lg font-bold">
                      ${(netWorth - (user?.balance || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-xs font-bold text-white shrink-0">
                  <TrendingUp size={14} />
                  <span>Demo Mode</span>
                </div>
              </div>
            </div>

            {/* Holdings Section */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Wallet className="text-blue-600" size={20} />
                Your Simulated Portfolio Holdings
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
                      <th className="pb-3 font-semibold">Asset</th>
                      <th className="pb-3 font-semibold text-right">Balance</th>
                      <th className="pb-3 font-semibold text-right">Market Price</th>
                      <th className="pb-3 font-semibold text-right">Value (USD)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm font-medium">
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                            $
                          </div>
                          <div>
                            <p className="text-slate-800 font-bold">US Dollar</p>
                            <p className="text-gray-400 text-xs">USD</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        ${user?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 text-right text-gray-400">$1.00</td>
                      <td className="py-4 text-right font-bold text-slate-800">
                        ${user?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                    {Object.keys(rates).map((symbol) => {
                      const qty = user?.holdings?.[symbol] || 0;
                      const assetPrice = rates[symbol]?.price || 0;
                      const totalValue = qty * assetPrice;
                      if (qty <= 0) return null;

                      return (
                        <tr key={symbol} className="hover:bg-slate-50 transition-colors">
                          <td className="py-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                                {symbol.slice(0, 3)}
                              </div>
                              <div>
                                <p className="text-slate-800 font-bold">{rates[symbol]?.name || symbol}</p>
                                <p className="text-gray-400 text-xs">{symbol}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            {qty.toLocaleString(undefined, { maximumFractionDigits: 6 })} {symbol}
                          </td>
                          <td className="py-4 text-right">
                            ${assetPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-4 text-right font-bold text-slate-800">
                            ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transactions Section */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Simulated Transaction Log</h3>
              {transactions.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-gray-200 rounded-2xl">
                  <p className="text-gray-400 text-sm">No transactions executed yet.</p>
                  <p className="text-xs text-gray-400 mt-1">Use the trade module to exchange simulated cryptocurrency.</p>
                </div>
              ) : (
                <div className="overflow-x-auto max-h-[300px]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
                        <th className="pb-3 font-semibold">Type</th>
                        <th className="pb-3 font-semibold">Details</th>
                        <th className="pb-3 font-semibold text-right">Amount</th>
                        <th className="pb-3 font-semibold text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-xs font-medium">
                      {transactions.map((tx, idx) => {
                        const date = new Date(tx.timestamp);
                        const isBuy = tx.type === "buy";
                        const isDeposit = tx.type === "deposit";
                        return (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3">
                              <span className={`inline-flex px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                                isDeposit ? "bg-green-100 text-green-800" : isBuy ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800"
                              }`}>
                                {tx.type}
                              </span>
                            </td>
                            <td className="py-3">
                              {isDeposit ? (
                                <span className="text-slate-800">Added Demo Funds</span>
                              ) : (
                                <span className="text-slate-800">
                                  {tx.action === "buy" ? "Bought" : "Sold"} {tx.cryptoId} at ${tx.price?.toLocaleString()}
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-right font-bold text-slate-800">
                              {isDeposit ? (
                                <span className="text-green-600">+${tx.usdAmount?.toLocaleString()}</span>
                              ) : (
                                <span>
                                  {isBuy ? "+" : "-"}{tx.cryptoAmount?.toLocaleString(undefined, { maximumFractionDigits: 6 })} {tx.cryptoId}
                                  <span className="block text-[10px] text-gray-400 font-normal mt-0.5">
                                    {isBuy ? "-" : "+"}${tx.usdAmount?.toLocaleString()} USD
                                  </span>
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-right text-gray-400">
                              {date.toLocaleTimeString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

          {/* Sidebar Area Right Column */}
          <div className="space-y-8">
            
            {/* Simulated Trade Module */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Trade Crypto (Mock)</h3>
              
              <div className="flex bg-slate-100 p-1 rounded-full mb-6">
                <button
                  type="button"
                  onClick={() => setTradeAction("buy")}
                  className={`flex-1 text-center py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    tradeAction === "buy" ? "bg-white text-slate-950 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setTradeAction("sell")}
                  className={`flex-1 text-center py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    tradeAction === "sell" ? "bg-white text-slate-950 shadow-sm" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Sell
                </button>
              </div>

              <form onSubmit={handleExecuteTrade} className="space-y-4">
                {/* Asset Selection */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Select Asset</label>
                  <select
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm text-slate-800"
                  >
                    {Object.keys(rates).map((symbol) => (
                      <option key={symbol} value={symbol}>
                        {rates[symbol]?.name || symbol} ({symbol}) - ${rates[symbol]?.price?.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Trade Mode Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Order By</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setTradeMode("cash"); setTradeAmount(""); }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border text-center transition cursor-pointer ${
                        tradeMode === "cash"
                          ? "bg-blue-50 border-blue-200 text-blue-600"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-slate-50"
                      }`}
                    >
                      USD Cash ($)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTradeMode("crypto"); setTradeAmount(""); }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border text-center transition cursor-pointer ${
                        tradeMode === "crypto"
                          ? "bg-blue-50 border-blue-200 text-blue-600"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-slate-50"
                      }`}
                    >
                      Crypto Quantity ({selectedAsset})
                    </button>
                  </div>
                </div>

                {/* Amount input */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    Amount {tradeMode === "cash" ? "(USD)" : `(Qty of ${selectedAsset})`}
                  </label>
                  <div className="relative">
                    {tradeMode === "cash" && (
                      <div className="absolute left-3 top-3.5 text-gray-400 text-sm font-bold">$</div>
                    )}
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={tradeAmount}
                      onChange={(e) => setTradeAmount(e.target.value)}
                      className={`w-full py-3 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 font-semibold text-slate-800 ${
                        tradeMode === "cash" ? "pl-7 pr-4" : "px-4"
                      }`}
                    />
                  </div>
                  {rates[selectedAsset] && tradeAmount && !isNaN(parseFloat(tradeAmount)) && (
                    <div className="mt-1.5 text-[11px] text-gray-400 font-medium">
                      Estimated conversion:{" "}
                      {tradeMode === "cash" ? (
                        <span>
                          {(parseFloat(tradeAmount) / rates[selectedAsset].price).toLocaleString(undefined, { maximumFractionDigits: 6 })}{" "}
                          {selectedAsset}
                        </span>
                      ) : (
                        <span>
                          ${(parseFloat(tradeAmount) * rates[selectedAsset].price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={tradeLoading}
                  className={`w-full py-3.5 mt-2 rounded-xl text-sm font-semibold transition cursor-pointer text-white shadow-sm flex items-center justify-center gap-2 ${
                    tradeAction === "buy"
                      ? "bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400"
                      : "bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400"
                  }`}
                >
                  {tradeLoading ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <span>Confirm {tradeAction === "buy" ? "Purchase" : "Sale"}</span>
                  )}
                </button>
              </form>
            </div>

            {/* Simulated Live Rates Widget */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-900">Simulated Prices</h3>
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
              <div className="space-y-4">
                {Object.keys(rates).map((symbol) => {
                  const data = rates[symbol];
                  const isPositive = data.change24h >= 0;
                  return (
                    <div key={symbol} className="flex justify-between items-center py-2 hover:bg-slate-50 transition-colors rounded-xl px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700">
                          {symbol}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{data.name}</p>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold">{symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-800 text-sm">${data.price?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                        <span className={`inline-flex items-center text-[10px] font-bold ${
                          isPositive ? "text-emerald-600" : "text-rose-600"
                        }`}>
                          {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                          {isPositive ? "+" : ""}{data.change24h?.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
