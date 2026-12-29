
import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Check,
  Users,
  FolderKanban,
  HardDrive,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  XCircle,
  ShieldCheck,
  Crown,
  Zap,
} from "lucide-react";
import { subscriptionService } from "../../services/subscriptionService";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStorage = (value) => {
  if (value == null) return "Not specified";

  if (value >= 1024) {
    return `${(value / 1024).toFixed(1)} GB`;
  }

  return `${value} MB`;
};

export default function Subscription() {
  const [plans, setPlans] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [billingCycle, setBillingCycle] = useState("MONTHLY");

  const [loading, setLoading] = useState(true);
  const [subscribingPlan, setSubscribingPlan] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCancelConfirmation, setShowCancelConfirmation] =
    useState(false);

  const loadSubscriptionData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const plansData = await subscriptionService.getPlans();

      setPlans(Array.isArray(plansData) ? plansData : []);

      try {
        const subscription = await subscriptionService.getCurrent();
        setCurrentSubscription(subscription);
      } catch (err) {
        if (err.response?.status === 404) {
          setCurrentSubscription(null);
        } else {
          throw err;
        }
      }
    } catch (err) {
      console.error("Failed to load subscription:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load subscription information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptionData();
  }, [loadSubscriptionData]);

  const handleSubscribe = async (plan) => {
    const confirmed = window.confirm(
      `Are you sure you want to subscribe to ${plan.name} on the ${billingCycle.toLowerCase()} plan?`
    );

    if (!confirmed) return;

    try {
      setSubscribingPlan(plan.code);
      setError("");
      setSuccess("");

      const subscription = await subscriptionService.subscribe(
        plan.code,
        billingCycle
      );

      setCurrentSubscription(subscription);
      setSuccess(`Successfully subscribed to ${plan.name}.`);
    } catch (err) {
      console.error("Subscription failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to subscribe. Please try again."
      );
    } finally {
      setSubscribingPlan("");
    }
  };

  const handleCancel = async () => {
    try {
      setCancelling(true);
      setError("");
      setSuccess("");

      const subscription = await subscriptionService.cancel();

      setCurrentSubscription(subscription);
      setSuccess("Your subscription has been cancelled.");
      setShowCancelConfirmation(false);
    } catch (err) {
      console.error("Cancellation failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to cancel subscription."
      );
    } finally {
      setCancelling(false);
    }
  };

  const isActive = currentSubscription?.status === "ACTIVE";

  const currentPlanCode = currentSubscription?.planCode;

  const getPlanPrice = (plan) =>
    billingCycle === "MONTHLY"
      ? plan.priceMonthly
      : plan.priceYearly;

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center gap-3 text-slate-500">
        <RefreshCw size={20} className="animate-spin" />
        Loading subscription...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <CreditCard size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Subscription Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your organization's subscription and plans.
            </p>
          </div>
        </div>

        <button
          onClick={loadSubscriptionData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <Check size={18} />
          {success}
        </div>
      )}

      {/* Current Subscription */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Current subscription
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your organization's active subscription details.
            </p>
          </div>

          <ShieldCheck className="text-indigo-500" size={24} />
        </div>

        {currentSubscription ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Subscription plan
              </p>

              <p className="mt-2 text-lg font-bold text-slate-900">
                {currentSubscription.planName}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {currentSubscription.planCode}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Billing cycle
              </p>

              <p className="mt-2 text-lg font-bold text-slate-900">
                {currentSubscription.billingCycle}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Subscription status
              </p>

              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                  isActive
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {currentSubscription.status}
              </span>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Current period ends
              </p>

              <p className="mt-2 text-lg font-bold text-slate-900">
                {formatDate(currentSubscription.currentPeriodEnd)}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
            <CreditCard
              size={32}
              className="mx-auto mb-3 text-slate-400"
            />

            <h3 className="font-semibold text-slate-800">
              No subscription found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Choose one of the available plans below to subscribe.
            </p>
          </div>
        )}

        {currentSubscription && (
          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2">
              <CalendarDays size={16} />
              Started: {formatDate(currentSubscription.startedAt)}
            </span>

            {currentSubscription.cancelledAt && (
              <span className="inline-flex items-center gap-2">
                <XCircle size={16} />
                Cancelled: {formatDate(currentSubscription.cancelledAt)}
              </span>
            )}
          </div>
        )}

        {isActive && (
          <div className="mt-5 flex justify-end">
            <button
              onClick={() => setShowCancelConfirmation(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <XCircle size={16} />
              Cancel subscription
            </button>
          </div>
        )}
      </div>

      {/* Cancel confirmation */}
      {showCancelConfirmation && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h3 className="font-semibold text-red-800">
            Cancel your subscription?
          </h3>

          <p className="mt-2 text-sm text-red-700">
            This will change your subscription status to CANCELLED.
            The current backend does not provide automatic end-of-period
            cancellation.
          </p>

          <div className="mt-4 flex gap-3">
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Confirm cancellation"}
            </button>

            <button
              onClick={() => setShowCancelConfirmation(false)}
              disabled={cancelling}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Keep subscription
            </button>
          </div>
        </div>
      )}

      {/* Available plans */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Available plans
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose a plan for your organization.
            </p>
          </div>

          <div className="flex w-fit rounded-lg bg-slate-100 p-1">
            <button
              onClick={() => setBillingCycle("MONTHLY")}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                billingCycle === "MONTHLY"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Monthly
            </button>

            <button
              onClick={() => setBillingCycle("YEARLY")}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                billingCycle === "YEARLY"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {plans.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-medium text-slate-700">
              No subscription plans available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan, index) => {
              const isCurrent =
                isActive && currentPlanCode === plan.code;

              const price = getPlanPrice(plan);

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-xl border bg-white p-6 ${
                    isCurrent
                      ? "border-indigo-500 ring-2 ring-indigo-100"
                      : "border-slate-200"
                  }`}
                >
                  {isCurrent && (
                    <span className="absolute -top-3 right-5 rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                      Current plan
                    </span>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      {index === 0 ? (
                        <Zap size={22} />
                      ) : index === 1 ? (
                        <Crown size={22} />
                      ) : (
                        <ShieldCheck size={22} />
                      )}
                    </div>

                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {plan.code}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    {plan.name}
                  </h3>

                  <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                    {plan.description || "Subscription plan for your organization."}
                  </p>

                  <div className="mt-5">
                    <span className="text-3xl font-bold text-slate-900">
                      {formatCurrency(price)}
                    </span>

                    <span className="ml-2 text-sm text-slate-500">
                      / {billingCycle === "MONTHLY" ? "month" : "year"}
                    </span>
                  </div>

                  <div className="my-6 h-px bg-slate-100" />

                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Users size={18} className="text-indigo-500" />
                      <span>
                        {plan.maxMembers ?? "Unlimited"} members
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <FolderKanban
                        size={18}
                        className="text-indigo-500"
                      />
                      <span>
                        {plan.maxProjects ?? "Unlimited"} projects
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <HardDrive size={18} className="text-indigo-500" />
                      <span>
                        {formatStorage(plan.maxStorageMb)} storage
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSubscribe(plan)}
                    disabled={
                      isCurrent ||
                      isActive ||
                      Boolean(subscribingPlan)
                    }
                    className={`mt-7 w-full rounded-lg px-4 py-3 text-sm font-semibold transition ${
                      isCurrent
                        ? "cursor-default bg-emerald-50 text-emerald-700"
                        : isActive
                        ? "cursor-not-allowed bg-slate-100 text-slate-400"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                  >
                    {isCurrent
                      ? "Current plan"
                      : isActive
                      ? "Cancel current plan first"
                      : subscribingPlan === plan.code
                      ? "Processing..."
                      : "Subscribe now"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment limitation */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>Billing information:</strong> Subscription activation is
        currently handled directly by the backend. Payment gateway
        integration, invoices and payment history are not yet available.
      </div>
    </div>
  );
}
