import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, MessageSquare, ChevronDown, Tag } from 'lucide-react';
import Fuse from 'fuse.js';
import { MainLayout } from '@/layouts/MainLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useFAQStore } from '@/store/faqStore';
import { useQuery } from '@tanstack/react-query';
import { getFAQ } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import type { FAQCategory } from '@/types';

const categories: (FAQCategory | 'All')[] = [
  'All',
  'Payroll',
  'Leave',
  'Benefits',
  'Attendance',
  'ID Card',
  'Travel',
  'Training',
  'General',
];

export default function FAQPage() {
  const { selectedCategory, setSelectedCategory, searchQuery, setSearchQuery } = useFAQStore();
  const navigate = useNavigate();

  const { data: faqs = [], isLoading } = useQuery({
    queryKey: ['faqs'],
    queryFn: getFAQ,
  });

  const fuse = useMemo(
    () =>
      new Fuse(faqs, {
        keys: ['question', 'answer', 'tags'],
        threshold: 0.3,
      }),
    [faqs]
  );

  const filteredFAQs = useMemo(() => {
    let results = faqs;

    if (searchQuery) {
      results = fuse.search(searchQuery).map((r) => r.item);
    }

    if (selectedCategory !== 'All') {
      results = results.filter((faq) => faq.category === selectedCategory);
    }

    return results;
  }, [faqs, searchQuery, selectedCategory, fuse]);

  const handleAskFollowUp = (question: string) => {
    navigate(ROUTES.CHAT, { state: { prefillQuestion: question } });
  };

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 container mx-auto px-4 py-8"
      >
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-bold mb-2">
              Frequently Asked Questions
            </h1>
            <p className="text-muted-foreground">
              Find quick answers to common questions about company policies
            </p>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-base rounded-xl"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 overflow-x-auto pb-2 scrollbar-thin">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="rounded-full"
              >
                {category}
              </Button>
            ))}
          </div>

          {/* FAQ List */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredFAQs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No results found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or browse a different category
              </p>
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            </motion.div>
          ) : (
            <Accordion type="single" collapsible className="space-y-3">
              {filteredFAQs.map((faq, index) => (
                <motion.div
                  key={faq.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <AccordionItem
                    value={faq.id}
                    className="border rounded-xl bg-card px-4 data-[state=open]:shadow-md transition-shadow"
                  >
                    <AccordionTrigger className="hover:no-underline py-4">
                      <div className="flex items-start gap-3 text-left">
                        <Badge variant="muted" className="mt-0.5 flex-shrink-0">
                          {faq.category}
                        </Badge>
                        <span className="font-medium">{faq.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <div className="pl-0 md:pl-16">
                        <p className="text-muted-foreground leading-relaxed mb-4">
                          {faq.answer}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          <Tag className="w-3 h-3 text-muted-foreground" />
                          {faq.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAskFollowUp(faq.question)}
                          className="gap-2"
                        >
                          <MessageSquare className="w-3 h-3" />
                          Ask follow-up in chat
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          )}
        </div>
      </motion.div>
    </MainLayout>
  );
}
