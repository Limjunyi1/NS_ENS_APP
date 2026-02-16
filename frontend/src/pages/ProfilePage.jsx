import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Copy, Check, ExternalLink, Plus, AlertCircle,
  User, Mail, Globe, MapPin, Twitter, Github, MessageCircle,
  Disc, Link2, Shield, Hash, Clock, Languages, FileText,
  Instagram, Facebook, Youtube, Linkedin,
} from 'lucide-react';
import axios from 'axios';
import LoadingSpinner, { ProfileSkeleton } from '../components/LoadingSpinner';

/* Map record keys → icon + label + link builder */
const RECORD_META = {
  email:        { icon: Mail,          label: 'Email',        link: (v) => `mailto:${v}` },
  url:          { icon: Globe,         label: 'Website',      link: (v) => v.startsWith('http') ? v : `https://${v}` },
  avatar:       { icon: User,          label: 'Avatar',       link: null },
  description:  { icon: FileText,      label: 'Description',  link: null },
  notice:       { icon: AlertCircle,   label: 'Notice',       link: null },
  keywords:     { icon: Hash,          label: 'Keywords',     link: null },
  discord:      { icon: MessageCircle, label: 'Discord',      link: null },
  github:       { icon: Github,        label: 'GitHub',       link: (v) => `https://github.com/${v}` },
  reddit:       { icon: MessageCircle, label: 'Reddit',       link: (v) => `https://reddit.com/u/${v}` },
  twitter:      { icon: Twitter,       label: 'Twitter',      link: (v) => `https://twitter.com/${v}` },
  telegram:     { icon: MessageCircle, label: 'Telegram',     link: (v) => `https://t.me/${v}` },
  delegate:     { icon: Shield,        label: 'ENS Delegate', link: null },
  linkedin:     { icon: Linkedin,      label: 'LinkedIn',     link: (v) => `https://linkedin.com/in/${v}` },
  instagram:    { icon: Instagram,     label: 'Instagram',    link: (v) => `https://instagram.com/${v}` },
  facebook:     { icon: Facebook,      label: 'Facebook',     link: (v) => `https://facebook.com/${v}` },
  youtube:      { icon: Youtube,       label: 'YouTube',      link: (v) => `https://youtube.com/${v}` },
  medium:       { icon: FileText,      label: 'Medium',       link: (v) => `https://medium.com/@${v}` },
  snapshot:     { icon: Shield,        label: 'Snapshot',     link: null },
  location:     { icon: MapPin,        label: 'Location',     link: null },
  header:       { icon: FileText,      label: 'Header',       link: null },
  timezone:     { icon: Clock,         label: 'Timezone',     link: null },
  language:     { icon: Languages,     label: 'Language',     link: null },
  cname:        { icon: Link2,         label: 'CNAME',        link: null },
  content_hash: { icon: Hash,          label: 'Content Hash', link: null },
};

const ProfilePage = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [addingToGraph, setAddingToGraph] = useState(false);
  const [addedToGraph, setAddedToGraph] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setProfile(null);
    setAddedToGraph(false);

    axios.get(`/api/resolve/${encodeURIComponent(name)}/`)
      .then((res) => {
        if (res.data.error) {
          setError(res.data.error);
        } else {
          setProfile(res.data);
        }
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Failed to fetch profile. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [name]);

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const handleAddToGraph = async () => {
    if (!profile) return;
    setAddingToGraph(true);
    try {
      // Add a self-referencing node by creating an edge to itself
      // (The graph visualization handles this, and the node will appear)
      // Better: just add an edge prompt or navigate to graph
      setAddedToGraph(true);
      navigate('/graph');
    } catch {
      // ignore
    } finally {
      setAddingToGraph(false);
    }
  };

  const truncateAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  // Separate records into categories
  const categorizeRecords = (records) => {
    if (!records) return { social: [], identity: [], technical: [] };

    const socialKeys = ['twitter', 'github', 'discord', 'reddit', 'telegram', 'linkedin', 'instagram', 'facebook', 'youtube', 'medium'];
    const technicalKeys = ['content_hash', 'cname', 'delegate', 'snapshot'];

    const social = [];
    const identity = [];
    const technical = [];

    Object.entries(records).forEach(([key, value]) => {
      const entry = { key, value };
      if (socialKeys.includes(key)) social.push(entry);
      else if (technicalKeys.includes(key)) technical.push(entry);
      else identity.push(entry);
    });

    return { social, identity, technical };
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary mb-8 transition-colors duration-200 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {loading && <ProfileSkeleton />}

      {error && (
        <div className="glass rounded-2xl p-8 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error/10 mb-4">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <h2 className="font-heading text-xl font-semibold text-text-primary mb-2">
            Could Not Resolve
          </h2>
          <p className="text-text-secondary mb-6">{error}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/15 text-primary-light text-sm font-medium hover:bg-primary/25 transition-colors duration-200 cursor-pointer"
          >
            Try Another Name
          </Link>
        </div>
      )}

      {profile && !error && (
        <div className="space-y-6 animate-fade-in">
          {/* Profile Header Card */}
          <div className="glass rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {profile.records?.avatar ? (
                  <img
                    src={profile.records.avatar}
                    alt={profile.name}
                    className="w-20 h-20 rounded-full object-cover ring-2 ring-primary/30"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={`w-20 h-20 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center ${
                    profile.records?.avatar ? 'hidden' : ''
                  }`}
                >
                  <span className="text-2xl font-bold text-primary-light">
                    {profile.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-1">
                  {profile.name}
                </h1>

                {/* Address */}
                <div className="flex items-center gap-2 mt-2">
                  <code className="text-sm font-mono text-text-secondary">
                    {truncateAddress(profile.address)}
                  </code>
                  <button
                    onClick={() => copyToClipboard(profile.address, 'address')}
                    className="p-1 rounded-md hover:bg-white/5 text-text-muted hover:text-text-secondary transition-colors duration-200 cursor-pointer"
                    title="Copy address"
                  >
                    {copiedField === 'address' ? (
                      <Check className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <a
                    href={`https://etherscan.io/address/${profile.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded-md hover:bg-white/5 text-text-muted hover:text-text-secondary transition-colors duration-200 cursor-pointer"
                    title="View on Etherscan"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Owner */}
                {profile.owner && profile.owner !== profile.address && (
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs text-text-muted">Owner:</span>
                    <code className="text-xs font-mono text-text-muted">
                      {truncateAddress(profile.owner)}
                    </code>
                  </div>
                )}

                {/* Description */}
                {profile.records?.description && (
                  <p className="text-sm text-text-secondary mt-3 leading-relaxed">
                    {profile.records.description}
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-glass-border">
              <Link
                to="/graph"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/15 text-primary-light text-sm font-medium hover:bg-primary/25 border border-primary/20 transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                View Graph
              </Link>
              <a
                href={`https://app.ens.domains/${profile.name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass text-text-secondary text-sm font-medium hover:text-text-primary transition-all duration-200 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                ENS App
              </a>
              <a
                href={`https://etherscan.io/address/${profile.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass text-text-secondary text-sm font-medium hover:text-text-primary transition-all duration-200 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Etherscan
              </a>
            </div>
          </div>

          {/* Records */}
          {profile.records && Object.keys(profile.records).length > 0 && (
            <RecordSections records={profile.records} categorize={categorizeRecords} copyToClipboard={copyToClipboard} copiedField={copiedField} />
          )}

          {/* Resolver info */}
          {profile.resolver_address && (
            <div className="glass rounded-2xl p-6">
              <h3 className="text-xs font-medium uppercase tracking-wider text-text-muted mb-3">
                Resolver
              </h3>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono text-text-secondary">
                  {truncateAddress(profile.resolver_address)}
                </code>
                <button
                  onClick={() => copyToClipboard(profile.resolver_address, 'resolver')}
                  className="p-1 rounded-md hover:bg-white/5 text-text-muted hover:text-text-secondary transition-colors duration-200 cursor-pointer"
                >
                  {copiedField === 'resolver' ? (
                    <Check className="w-3.5 h-3.5 text-success" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Record Sections Component ─── */
const RecordSections = ({ records, categorize, copyToClipboard, copiedField }) => {
  const { social, identity, technical } = categorize(records);

  return (
    <>
      {social.length > 0 && (
        <RecordGroup title="Social" records={social} copyToClipboard={copyToClipboard} copiedField={copiedField} />
      )}
      {identity.length > 0 && (
        <RecordGroup title="Identity" records={identity} copyToClipboard={copyToClipboard} copiedField={copiedField} />
      )}
      {technical.length > 0 && (
        <RecordGroup title="Technical" records={technical} copyToClipboard={copyToClipboard} copiedField={copiedField} />
      )}
    </>
  );
};

const RecordGroup = ({ title, records, copyToClipboard, copiedField }) => (
  <div className="glass rounded-2xl p-6 sm:p-8">
    <h3 className="text-xs font-medium uppercase tracking-wider text-text-muted mb-5">
      {title}
    </h3>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {records.map(({ key, value }) => {
        const meta = RECORD_META[key] || { icon: Hash, label: key, link: null };
        const Icon = meta.icon;
        const link = meta.link ? meta.link(value) : null;

        return (
          <div
            key={key}
            className="flex items-center gap-3 p-3 rounded-xl bg-dark-800/40 hover:bg-dark-800/60 transition-colors duration-200 group"
          >
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-dark-700/60 flex items-center justify-center">
              <Icon className="w-4 h-4 text-text-muted" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-text-muted mb-0.5">{meta.label}</div>
              {link ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary-light hover:text-primary truncate block transition-colors duration-200 cursor-pointer"
                >
                  {value}
                </a>
              ) : (
                <div className="text-sm text-text-secondary truncate" title={value}>
                  {value}
                </div>
              )}
            </div>
            <button
              onClick={() => copyToClipboard(value, key)}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-white/5 text-text-muted hover:text-text-secondary transition-all duration-200 cursor-pointer"
            >
              {copiedField === key ? (
                <Check className="w-3.5 h-3.5 text-success" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        );
      })}
    </div>
  </div>
);

export default ProfilePage;
