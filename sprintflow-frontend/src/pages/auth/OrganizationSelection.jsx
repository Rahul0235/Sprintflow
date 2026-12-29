
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const OrganizationSelection = () => {
  const navigate = useNavigate();

  const {
    organizations,
    selectOrganization,
  } = useAuth();

  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleContinue = async () => {
    if (!selectedId) {
      setError("Please select an organization.");
      return;
    }

    const organization = organizations.find(
      (org) => org.organizationId === selectedId
    );

    if (!organization) {
      setError("Selected organization was not found.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await selectOrganization(organization);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to select organization. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Building2 size={28} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Select organization
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Choose the organization you want to work in.
          </p>
        </div>

        <div className="space-y-3">
          {organizations.map((organization) => (
            <button
              key={organization.organizationId}
              type="button"
              onClick={() => setSelectedId(organization.organizationId)}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                selectedId === organization.organizationId
                  ? "border-indigo-600 bg-indigo-50"
                  : "border-slate-200 hover:border-indigo-300"
              }`}
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {organization.organizationName}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {organization.organizationSlug}
                </p>

                <span className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                  {organization.role}
                </span>
              </div>

              <div
                className={`h-5 w-5 rounded-full border-2 ${
                  selectedId === organization.organizationId
                    ? "border-indigo-600 bg-indigo-600"
                    : "border-slate-300"
                }`}
              />
            </button>
          ))}
        </div>

        {organizations.length === 0 && (
          <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
            No organizations are available for this account.
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleContinue}
          disabled={!selectedId || submitting}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Opening organization..." : "Continue"}
          {!submitting && <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );
};

export default OrganizationSelection;
