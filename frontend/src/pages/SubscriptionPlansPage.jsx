import { useEffect, useState } from "react"
import api from "../api/axios"
import Navbar from "../components/Navbar"
import PageHeader from "../components/common/PageHeader"
import LoadingSpinner from "../components/common/LoadingSpinner"
import ErrorMessage from "../components/common/ErrorMessage"

export default function SubscriptionPlansPage() {
  const [plans, setPlans] = useState([])
  const [subscription, setSubscription] = useState(null)
  const [credits, setCredits] = useState([])
  const [loading, setLoading] = useState(true)
  const [paymentLoading, setPaymentLoading] = useState("")
  const [message, setMessage] = useState("")
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")))

  const fetchDetails = async () => {
    try {
      const [meRes, plansRes, subRes, creditsRes] = await Promise.all([
        api.get("/auth/me"),
        api.get("/saas/plans"),
        api.get("/saas/subscription"),
        api.get("/saas/credits")
      ])
      localStorage.setItem("user", JSON.stringify(meRes.data))
      setUser(meRes.data)
      setPlans(plansRes.data)
      setSubscription(subRes.data)
      setCredits(creditsRes.data)
    } catch (error) {
      console.error(error)
      setMessage(error.response?.data?.detail || "Subscription details could not be loaded")
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchDetails() }, [])

  const handleLogout = () => { localStorage.clear(); window.location.href = "/" }

  const openRazorpayCheckout = (order) => {
    if (!window.Razorpay) { setMessage("Razorpay checkout script is not loaded"); return }
    const razorpay = new window.Razorpay({
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      name: "Enterprise Workflow",
      description: `${order.plan_name} Subscription`,
      order_id: order.order_id,
      handler: async (response) => {
        try {
          const verifyResponse = await api.post(
            "/payments/verify-razorpay",
            {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan_name: order.plan_name
            }
          )
          setSubscription(verifyResponse.data.subscription)
          setMessage(verifyResponse.data.message)
          fetchDetails()
        } catch (error) {
          console.error(error)
          setMessage(error.response?.data?.detail || "Payment verification failed")
        }
      }
    })
    razorpay.on("payment.failed", () => setMessage("Razorpay payment was not completed"))
    razorpay.open()
  }

  const handleRazorpayPayment = async (planName) => {
    try {
      setPaymentLoading(planName)
      const response = await api.post(
        "/payments/create-payment",
        { provider: "razorpay", plan_name: planName }
      )
      openRazorpayCheckout(response.data)
    } catch (error) {
      console.error(error)
      setMessage(error.response?.data?.detail || "Razorpay order could not be created")
    } finally { setPaymentLoading("") }
  }

  const currentPlanName = subscription?.plan?.name

  const getPlanFeatures = (features) =>
    features ? features.split(";").map((f) => f.trim()).filter(Boolean) : []

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} handleLogout={handleLogout} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PageHeader
          title="Subscription"
          subtitle="Manage organization billing, plans, and usage credits"
          icon={<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>}
          action={subscription && (
            <div className="flex gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
                <p className="text-xs text-slate-500">Active Plan</p>
                <p className="text-lg font-bold text-slate-900">{currentPlanName || "Not Set"}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
                <p className="text-xs text-slate-500">Credits</p>
                <p className="text-lg font-bold text-slate-900">{subscription.credits_remaining}</p>
              </div>
            </div>
          )}
        />

        <ErrorMessage message={message} />

        {loading ? (
          <LoadingSpinner message="Loading subscription plans..." />
        ) : user?.role !== "admin" ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center text-sm text-slate-400">
            Subscription management is available only for admins.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {plans.map((plan) => {
                const isCurrent = currentPlanName === plan.name
                return (
                  <div key={plan.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden flex flex-col ${
                    isCurrent ? "border-emerald-300 ring-1 ring-emerald-200" : "border-slate-200"
                  }`}>
                    <div className={`p-5 border-b ${isCurrent ? "border-emerald-100 bg-emerald-50/50" : "border-slate-100"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                          <p className="text-slate-500 mt-1">
                            <span className="text-2xl font-bold text-slate-800">Rs {plan.monthly_price}</span> / month
                          </p>
                        </div>
                        {isCurrent && (
                          <span className="bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md px-2.5 py-1 text-xs font-semibold">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                          <p className="text-xl font-bold text-slate-900">{plan.monthly_credits}</p>
                          <p className="text-xs text-slate-500">Credits</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                          <p className="text-xl font-bold text-slate-900">{plan.max_users}</p>
                          <p className="text-xs text-slate-500">Users</p>
                        </div>
                      </div>
                      <ul className="space-y-2 flex-1">
                        {getPlanFeatures(plan.features).map((feature) => (
                          <li key={feature} className="flex gap-2 text-sm text-slate-700">
                            <svg className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        disabled={!!paymentLoading}
                        onClick={() => handleRazorpayPayment(plan.name)}
                        className={`w-full mt-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                          paymentLoading === plan.name
                            ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                            : isCurrent
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                              : "bg-indigo-600 hover:bg-indigo-700 text-white"
                        }`}
                      >
                        {paymentLoading === plan.name ? "Opening Razorpay..." : isCurrent ? "Renew Plan" : `Choose ${plan.name}`}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-emerald-50 text-emerald-600 rounded-lg p-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-slate-900">Credit History</h2>
              </div>
              {credits.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {credits.slice(0, 8).map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between py-3">
                      <p className="text-sm text-slate-700">{entry.reason}</p>
                      <span className="text-sm font-bold text-emerald-700">+{entry.change_amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400 py-4">No credit history available.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}