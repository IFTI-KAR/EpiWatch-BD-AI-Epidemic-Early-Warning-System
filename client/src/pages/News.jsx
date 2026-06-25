import { useState, useEffect } from 'react';
import Topbar from '../components/Layout/Topbar';
import NewsFeed from '../components/News/NewsFeed';
import api from '../services/api';
import { Filter, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_FILTERS = ['ALL', 'WATERBORNE_SIGNAL', 'DENGUE_SIGNAL', 'RESPIRATORY_SIGNAL', 'GENERAL_HEALTH'];
const CATEGORY_LABELS  = {
  ALL: 'All', WATERBORNE_SIGNAL: '💧 Waterborne', DENGUE_SIGNAL: '🦟 Dengue',
  RESPIRATORY_SIGNAL: '🫁 Respiratory', GENERAL_HEALTH: '🏥 General'
};

export default function NewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // SmartCity citizen report form
  const [reportForm, setReportForm] = useState({ type: 'waterlogging', districtId: '', description: '' });
  const [districts, setDistricts] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Fetch news articles from DB (seeded data)
    // Using alerts endpoint as a proxy since we seeded NewsArticles
    // In production this would be GET /api/news
    Promise.all([
      api.get('/districts'),
    ]).then(([dRes]) => {
      setDistricts(dRes.data);
    }).catch(() => {});

    // Fetch seeded news articles
    api.get('/reports')
      .then((r) => setArticles(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Use seeded demo articles if API returns empty
  const DEMO_ARTICLES = [
    { _id: '1', headline: 'ঢাকায় ডায়রিয়া ও কলেরার প্রাদুর্ভাব বাড়ছে — স্বাস্থ্য মন্ত্রণালয়', nlpCategory: 'WATERBORNE_SIGNAL', confidence: 0.91, sourceName: 'Prothom Alo', language: 'bn', publishedAt: new Date(Date.now() - 3600000).toISOString(), districtTag: 'Dhaka' },
    { _id: '2', headline: 'Cholera outbreak reported in Sylhet district after floods', nlpCategory: 'WATERBORNE_SIGNAL', confidence: 0.87, sourceName: 'Daily Star', language: 'en', publishedAt: new Date(Date.now() - 7200000).toISOString(), districtTag: 'Sylhet' },
    { _id: '3', headline: 'ডেঙ্গু জ্বরে আক্রান্তের সংখ্যা বাড়ছে, এডিস মশার লার্ভা পাওয়া গেছে', nlpCategory: 'DENGUE_SIGNAL', confidence: 0.88, sourceName: 'Jugantor', language: 'bn', publishedAt: new Date(Date.now() - 10800000).toISOString(), districtTag: 'Gazipur' },
    { _id: '4', headline: 'Dengue cases surge in Dhaka — hospitals overwhelmed', nlpCategory: 'DENGUE_SIGNAL', confidence: 0.83, sourceName: 'BDNews24', language: 'en', publishedAt: new Date(Date.now() - 14400000).toISOString(), districtTag: 'Dhaka' },
    { _id: '5', headline: 'IEDCR reports elevated waterborne disease surveillance signals in Barisal', nlpCategory: 'WATERBORNE_SIGNAL', confidence: 0.79, sourceName: 'IEDCR Bulletin', language: 'en', publishedAt: new Date(Date.now() - 18000000).toISOString(), districtTag: 'Barisal' },
    { _id: '6', headline: 'বাগেরহাটে ডায়রিয়ায় আক্রান্ত হয়ে ৩ জনের মৃত্যু', nlpCategory: 'WATERBORNE_SIGNAL', confidence: 0.93, sourceName: 'Prothom Alo', language: 'bn', publishedAt: new Date(Date.now() - 21600000).toISOString(), districtTag: 'Bagerhat' },
    { _id: '7', headline: 'WHO Bangladesh raises dengue alert level for August', nlpCategory: 'DENGUE_SIGNAL', confidence: 0.82, sourceName: 'Daily Star', language: 'en', publishedAt: new Date(Date.now() - 25200000).toISOString(), districtTag: null },
    { _id: '8', headline: 'Respiratory illness cases rising in Rangpur — health officials monitor', nlpCategory: 'RESPIRATORY_SIGNAL', confidence: 0.71, sourceName: 'BDNews24', language: 'en', publishedAt: new Date(Date.now() - 28800000).toISOString(), districtTag: 'Rangpur' },
    { _id: '9', headline: 'Hospital capacity under strain across Chittagong due to flood illness', nlpCategory: 'GENERAL_HEALTH', confidence: 0.62, sourceName: 'Daily Star', language: 'en', publishedAt: new Date(Date.now() - 32400000).toISOString(), districtTag: 'Chittagong' },
    { _id: '10', headline: 'Waterlogging continues in Dhaka Mirpur — mosquito breeding alert issued', nlpCategory: 'DENGUE_SIGNAL', confidence: 0.76, sourceName: 'Prothom Alo', language: 'en', publishedAt: new Date(Date.now() - 36000000).toISOString(), districtTag: 'Dhaka' },
  ];

  const displayArticles = articles.length > 0 ? articles : DEMO_ARTICLES;
  const filtered = categoryFilter === 'ALL'
    ? displayArticles
    : displayArticles.filter((a) => a.nlpCategory === categoryFilter);

  const handleReport = async (e) => {
    e.preventDefault();
    if (!reportForm.districtId || !reportForm.description) {
      toast.error('Please fill all fields');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/reports', { ...reportForm });
      toast.success(`Report submitted! NLP: ${data.nlpCategory}`);
      setReportForm((f) => ({ ...f, description: '' }));
      setArticles((prev) => [{
        _id: data.reportId,
        headline: reportForm.description,
        nlpCategory: data.nlpCategory,
        confidence: 0.75,
        sourceName: 'Citizen Report',
        language: 'en',
        publishedAt: new Date().toISOString(),
        districtTag: data.districtName,
      }, ...prev]);
    } catch {
      toast.error('Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="main-content">
      <Topbar title="Intelligence Feed" />
      <div className="page-content">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* News feed */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  className={`btn ${categoryFilter === cat ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ padding: '5px 12px', fontSize: 11 }}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
            <div className="card">
              <div className="card-title">
                NLP-Classified News ({filtered.length})
              </div>
              {loading ? (
                <div className="loading-screen" style={{ height: 200 }}><div className="spinner" /></div>
              ) : (
                <NewsFeed articles={filtered} />
              )}
            </div>
          </div>

          {/* SmartCity citizen report */}
          <div>
            <div className="card">
              <div className="card-title">🏙️ SmartCity Report</div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>
                Report waterlogging, mosquito breeding sites, or disease cases in your area.
                Reports are processed by our NLP pipeline and trigger immediate risk recalculation.
              </p>
              <form onSubmit={handleReport} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    Report Type
                  </label>
                  <select
                    className="input"
                    value={reportForm.type}
                    onChange={(e) => setReportForm((f) => ({ ...f, type: e.target.value }))}
                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                  >
                    <option value="waterlogging">Waterlogging</option>
                    <option value="mosquito_breeding">Mosquito Breeding</option>
                    <option value="disease_case">Disease Case</option>
                    <option value="other">Other Health Concern</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    District
                  </label>
                  <select
                    className="input"
                    value={reportForm.districtId}
                    onChange={(e) => setReportForm((f) => ({ ...f, districtId: e.target.value }))}
                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                  >
                    <option value="">Select district...</option>
                    {districts.map((d) => (
                      <option key={d._id} value={d._id}>{d.name} ({d.division})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    Description
                  </label>
                  <textarea
                    className="input"
                    rows={4}
                    placeholder="Describe what you observed... (Bangla or English)"
                    value={reportForm.description}
                    onChange={(e) => setReportForm((f) => ({ ...f, description: e.target.value }))}
                    style={{ resize: 'vertical' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={14} />
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
