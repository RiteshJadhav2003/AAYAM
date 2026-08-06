import { useState, useEffect, useRef } from "react";
import { Bell, Check, Sparkles, FileText, CheckCircle, Clock } from "lucide-react";
import { getStudentNotifications, markNotificationAsRead, markAllNotificationsAsRead } from "../api/assignment";

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 15000); // Poll every 15s
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const loadNotifications = async () => {
        try {
            const res = await getStudentNotifications();
            setNotifications(res.data || []);
        } catch (err) {
            // Silence silent notification errors
        }
    };

    const handleMarkRead = async (id) => {
        try {
            await markNotificationAsRead(id);
            setNotifications(prev => prev.map(n => n.notificationId === id ? { ...n, isRead: true } : n));
        } catch (err) {
            console.error("Failed to mark read:", err);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (err) {
            console.error("Failed to mark all read:", err);
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const getTypeIcon = (type) => {
        switch (type) {
            case "EVALUATION_PUBLISHED":
                return <Sparkles size={14} className="text-emerald-400" />;
            case "SUBMISSION_SUCCESS":
                return <CheckCircle size={14} className="text-blue-400" />;
            case "NEW_ASSIGNMENT":
                return <FileText size={14} className="text-violet-400" />;
            default:
                return <Bell size={14} className="text-amber-400" />;
        }
    };

    return (
        <div className="relative inline-block" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all"
                title="Notifications"
            >
                <Bell size={16} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#120F23] border border-white/15 rounded-2xl shadow-2xl z-50 overflow-hidden text-xs">
                    <div className="p-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                        <span className="font-bold text-white flex items-center gap-1.5">
                            <Bell size={14} className="text-violet-400" /> Notifications
                        </span>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                className="text-[11px] text-violet-400 hover:underline font-semibold"
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                        {notifications.length === 0 ? (
                            <div className="p-6 text-center text-white/40 text-xs">No notifications yet</div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.notificationId}
                                    onClick={() => handleMarkRead(n.notificationId)}
                                    className={`p-3 cursor-pointer transition-colors flex items-start gap-2.5 ${
                                        n.isRead ? "bg-transparent opacity-60" : "bg-violet-500/10"
                                    }`}
                                >
                                    <div className="mt-0.5 p-1.5 rounded-lg bg-white/5 border border-white/10">
                                        {getTypeIcon(n.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-semibold text-white truncate">{n.title}</div>
                                        <div className="text-white/60 text-[11px] mt-0.5 line-clamp-2">{n.message}</div>
                                        <div className="text-[9px] text-white/30 mt-1">
                                            {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
