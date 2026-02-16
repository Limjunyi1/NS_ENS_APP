import React from 'react';
import { Link } from 'react-router-dom';
import { User, GitFork, Shield, Sparkles, Globe, Search as SearchIcon } from 'lucide-react';
import SearchBar from '../components/SearchBar';

const HomePage = () => {
  const features = [
    {
      icon: User,
      title: 'Profile Lookup',
      description: 'Resolve any ENS name to view its address, owner, and linked social records.',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      icon: GitFork,
      title: 'Social Graph',
      description: 'Visualize ENS friendship connections as an interactive network graph.',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      icon: Shield,
      title: 'On-Chain Records',
      description: 'View text records, content hashes, social links, and resolver information.',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
  ];

  const sampleNames = ['vitalik.eth', 'nick.eth', 'brantly.eth', 'rainbowwallet.eth'];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-4 pt-20 pb-16 sm:pt-28 sm:pb-24">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-text-secondary mb-8 animate-fade-in">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Powered by Ethereum Name Service
        </div>

        {/* Heading */}
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-center leading-tight mb-6 animate-fade-in">
          Explore the{' '}
          <span className="gradient-text">Ethereum</span>
          <br />
          Name Service
        </h1>

        {/* Subtitle */}
        <p className="text-text-secondary text-base sm:text-lg text-center max-w-xl mb-10 leading-relaxed animate-fade-in" style={{ animationDelay: '0.1s' }}>
          Look up ENS profiles, discover on-chain identity records, and map
          social connections in a visual graph.
        </p>

        {/* Search Bar */}
        <div className="w-full max-w-xl animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <SearchBar large autoFocus />
        </div>

        {/* Sample names */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-6 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <span className="text-xs text-text-muted mr-1">Try:</span>
          {sampleNames.map((name) => (
            <Link
              key={name}
              to={`/profile/${name}`}
              className="px-3 py-1 rounded-lg text-xs font-mono text-text-secondary hover:text-primary-light bg-dark-800/60 hover:bg-dark-700/60 border border-glass-border hover:border-primary/30 transition-all duration-200 cursor-pointer"
            >
              {name}
            </Link>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-5xl mx-auto px-4 pb-20 sm:pb-28 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 stagger-children">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="glass rounded-2xl p-6 sm:p-8 hover:scale-[1.02] transition-transform duration-300"
              >
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${feature.bgColor} mb-5`}>
                  <Icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="font-heading text-lg font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center animate-fade-in">
          <Link
            to="/graph"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary/15 hover:bg-primary/25 text-primary-light text-sm font-medium border border-primary/20 hover:border-primary/40 transition-all duration-200 cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            Explore the Social Graph
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-4 pb-20 sm:pb-28 w-full">
        <h2 className="font-heading text-2xl font-bold text-center mb-12 text-text-primary">
          How It Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 stagger-children">
          {[
            {
              step: '01',
              title: 'Search',
              desc: 'Enter any ENS name to start exploring.',
              icon: SearchIcon,
            },
            {
              step: '02',
              title: 'Discover',
              desc: 'View on-chain records, social profiles, and addresses.',
              icon: User,
            },
            {
              step: '03',
              title: 'Connect',
              desc: 'Build and visualize social connections in the graph.',
              icon: GitFork,
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full glass mb-4">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-xs font-mono text-primary mb-2">{item.step}</div>
              <h3 className="font-heading text-base font-semibold text-text-primary mb-1">
                {item.title}
              </h3>
              <p className="text-sm text-text-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
