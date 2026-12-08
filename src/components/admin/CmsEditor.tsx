'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  TextField,
  Button,
  Stack,
  IconButton,
  Chip,
  Alert,
  Snackbar,
  MenuItem,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined';
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import type { PortfolioData, ExperienceEntry, ServiceItem, SkillRow } from '@/data/resume';
import { defaultPortfolioData } from '@/data/resume';
import { saveCmsContentAction, resetCmsContentAction } from '@/app/admin/actions';

const TAB_KEYS = ['profile', 'services', 'experience', 'skills', 'education', 'contact'] as const;
type TabKey = (typeof TAB_KEYS)[number];

const SKILL_CATEGORIES = [
  'frontend',
  'backend',
  'database',
  'cloud & devops',
  'integrations',
  'tooling',
];

type CmsEditorProps = {
  initialData: PortfolioData;
  initialUpdatedAt: string | null;
  initialTab?: string;
};

function moveItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const nextIndex = index + delta;
  if (nextIndex < 0 || nextIndex >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, item);
  return copy;
}

function parseCsv(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function CmsEditor({
  initialData,
  initialUpdatedAt,
  initialTab,
}: CmsEditorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab') ?? initialTab;
  const tab: TabKey = TAB_KEYS.includes(urlTab as TabKey) ? (urlTab as TabKey) : 'profile';

  const setTab = (next: TabKey) => {
    router.replace(`/admin/cms?tab=${next}`, { scroll: false });
  };
  const [data, setData] = React.useState<PortfolioData>(initialData);
  const [savedSnapshot, setSavedSnapshot] = React.useState<string>(() =>
    JSON.stringify(initialData)
  );
  const [updatedAt, setUpdatedAt] = React.useState<string | null>(initialUpdatedAt);
  const [saving, setSaving] = React.useState(false);
  const [skillFilter, setSkillFilter] = React.useState<string>('all');
  const [expandedJob, setExpandedJob] = React.useState<string | false>(
    initialData.experience[0]?.id ?? false
  );
  const [feedback, setFeedback] = React.useState<{
    open: boolean;
    severity: 'success' | 'error';
    message: string;
  }>({ open: false, severity: 'success', message: '' });

  const isDirty = JSON.stringify(data) !== savedSnapshot;

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await saveCmsContentAction(data);
      if (result.ok) {
        setSavedSnapshot(JSON.stringify(data));
        setUpdatedAt(result.updatedAt);
        setFeedback({
          open: true,
          severity: 'success',
          message: 'Saved to Neon DB and published to front page!',
        });
      } else {
        setFeedback({ open: true, severity: 'error', message: result.error });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const confirmed = window.confirm(
      'Reset all portfolio sections back to the default resume.ts values? This will overwrite Neon DB.'
    );
    if (!confirmed) return;

    setSaving(true);
    try {
      const result = await resetCmsContentAction();
      if (result.ok) {
        setData(defaultPortfolioData);
        setSavedSnapshot(JSON.stringify(defaultPortfolioData));
        setUpdatedAt(result.updatedAt);
        setFeedback({
          open: true,
          severity: 'success',
          message: 'Portfolio content reset to defaults.',
        });
      } else {
        setFeedback({ open: true, severity: 'error', message: result.error });
      }
    } finally {
      setSaving(false);
    }
  };

  // Service helpers
  const updateService = (index: number, patch: Partial<ServiceItem>) => {
    setData((prev) => ({
      ...prev,
      services: prev.services.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addService = () => {
    const newItem: ServiceItem = {
      id: `service-${Date.now()}`,
      title: 'New Service',
      description: 'Describe what you can build or automate for clients.',
      examples: ['Automation'],
    };
    setData((prev) => ({ ...prev, services: [...prev.services, newItem] }));
  };

  // Experience helpers
  const updateExperience = (index: number, patch: Partial<ExperienceEntry>) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addExperience = () => {
    const id = `job-${Date.now()}`;
    const newJob: ExperienceEntry = {
      id,
      company: 'New Company / Client',
      role: 'Full Stack Developer',
      period: 'Present',
      project: 'Project Title',
      url: '',
      summary: 'Brief overview of what you built.',
      highlights: ['Key achievement or feature delivered'],
      stack: ['ReactJS', 'TypeScript'],
    };
    setData((prev) => ({ ...prev, experience: [newJob, ...prev.experience] }));
    setExpandedJob(id);
  };

  // Skills helpers
  const updateSkill = (index: number, patch: Partial<SkillRow>) => {
    setData((prev) => ({
      ...prev,
      skillsTable: prev.skillsTable.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addSkill = () => {
    const category = skillFilter === 'all' ? 'frontend' : skillFilter;
    const newSkill: SkillRow = {
      name: 'New Technology',
      category,
      proficiency: 3,
      years: '0.1 yrs',
      lastUsed: 'Present',
    };
    setData((prev) => ({ ...prev, skillsTable: [newSkill, ...prev.skillsTable] }));
  };

  return (
    <Box>
      {/* Header & Save Bar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' } }}>
              Portfolio CMS
            </Typography>
            <Chip
              size="small"
              label={isDirty ? 'Unsaved changes' : 'Published'}
              color={isDirty ? 'warning' : 'success'}
              variant={isDirty ? 'filled' : 'outlined'}
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            Edit any front-page section below and publish directly to Neon PostgreSQL.
            {updatedAt && ` Last saved ${new Date(updatedAt).toLocaleString()}.`}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            startIcon={<RestartAltOutlinedIcon fontSize="small" />}
            onClick={handleReset}
            disabled={saving}
            sx={{ borderColor: 'rgba(145, 158, 171, 0.32)', color: '#637381' }}
          >
            Reset Defaults
          </Button>
          <Button
            component="a"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            size="small"
            startIcon={<OpenInNewOutlinedIcon fontSize="small" />}
          >
            Preview Site
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<SaveOutlinedIcon fontSize="small" />}
            onClick={handleSave}
            disabled={saving || !isDirty}
            sx={{ px: 2.5 }}
          >
            {saving ? 'Saving...' : 'Save & Publish'}
          </Button>
        </Stack>
      </Box>

      {/* Section Tabs */}
      <Card sx={{ mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_e, next: TabKey) => setTab(next)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: 2,
            borderBottom: '1px solid rgba(145, 158, 171, 0.16)',
            '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 54 },
          }}
        >
          <Tab value="profile" label="Hero & Profile" />
          <Tab value="services" label={`Services (${data.services.length})`} />
          <Tab value="experience" label={`Work History (${data.experience.length})`} />
          <Tab value="skills" label={`Skills (${data.skillsTable.length})`} />
          <Tab value="education" label="Education" />
          <Tab value="contact" label="Contact CTA" />
        </Tabs>

        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          {/* TAB 1: PROFILE / HERO */}
          {tab === 'profile' && (
            <Stack spacing={2.5} sx={{ maxWidth: 760 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2.5,
                }}
              >
                <TextField
                  label="Full Name"
                  value={data.profile.name}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, name: e.target.value },
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Headline / Title"
                  value={data.profile.title}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, title: e.target.value },
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Location"
                  value={data.profile.location}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, location: e.target.value },
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Email"
                  type="email"
                  value={data.profile.email}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, email: e.target.value },
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="CV Portrait URL"
                  placeholder="/profile.jpg"
                  value={data.profile.avatarUrl ?? '/profile.jpg'}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, avatarUrl: e.target.value },
                    }))
                  }
                  fullWidth
                />
              </Box>
              <TextField
                label="Hero Summary"
                value={data.profile.summary}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, summary: e.target.value },
                  }))
                }
                multiline
                minRows={4}
                fullWidth
              />
            </Stack>
          )}

          {/* TAB 2: SERVICES */}
          {tab === 'services' && (
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 2.5,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Services &amp; Automation Cards
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddOutlinedIcon />}
                  onClick={addService}
                >
                  Add Service
                </Button>
              </Box>

              <Stack spacing={2.5}>
                {data.services.map((service, idx) => (
                  <Box
                    key={service.id}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: '1px solid rgba(145, 158, 171, 0.24)',
                      bgcolor: '#FAFBFC',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        #{idx + 1} · {service.title || 'Untitled Service'}
                      </Typography>
                      <Stack direction="row" spacing={0.5}>
                        <IconButton
                          size="small"
                          disabled={idx === 0}
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              services: moveItem(prev.services, idx, -1),
                            }))
                          }
                        >
                          <ArrowUpwardOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          disabled={idx === data.services.length - 1}
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              services: moveItem(prev.services, idx, 1),
                            }))
                          }
                        >
                          <ArrowDownwardOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              services: prev.services.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <DeleteOutlineOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Box>

                    <Stack spacing={2}>
                      <TextField
                        label="Service Title"
                        value={service.title}
                        onChange={(e) => updateService(idx, { title: e.target.value })}
                        fullWidth
                        size="small"
                      />
                      <TextField
                        label="Description"
                        value={service.description}
                        onChange={(e) => updateService(idx, { description: e.target.value })}
                        multiline
                        minRows={2}
                        fullWidth
                        size="small"
                      />
                      <TextField
                        label="Tags / Examples (comma-separated)"
                        value={service.examples.join(', ')}
                        onChange={(e) =>
                          updateService(idx, { examples: parseCsv(e.target.value) })
                        }
                        fullWidth
                        size="small"
                      />
                      <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                        {service.examples.map((ex, chipIdx) => (
                          <Chip key={`${ex}-${chipIdx}`} label={ex} size="small" />
                        ))}
                      </Stack>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Box>
          )}

          {/* TAB 3: WORK HISTORY / EXPERIENCE */}
          {tab === 'experience' && (
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 2.5,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Work History Entries
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddOutlinedIcon />}
                  onClick={addExperience}
                >
                  Add Role
                </Button>
              </Box>

              <Stack spacing={1.5}>
                {data.experience.map((job, idx) => (
                  <Accordion
                    key={job.id}
                    expanded={expandedJob === job.id}
                    onChange={(_e, isExpanded) => setExpandedJob(isExpanded ? job.id : false)}
                    disableGutters
                    elevation={0}
                    sx={{
                      border: '1px solid rgba(145, 158, 171, 0.24)',
                      borderRadius: '12px !important',
                      overflow: 'hidden',
                      '&:before': { display: 'none' },
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMoreOutlinedIcon />}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: '100%',
                          pr: 1,
                          gap: 2,
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {job.company} — {job.role}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {job.period} · {job.project}
                            {job.url ? ` · ${job.url.replace(/^https?:\/\//, '')}` : ''}
                          </Typography>
                        </Box>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails sx={{ bgcolor: '#FAFBFC', pt: 2 }}>
                      <Stack spacing={2}>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 0.5,
                          }}
                        >
                          <Button
                            size="small"
                            disabled={idx === 0}
                            startIcon={<ArrowUpwardOutlinedIcon fontSize="small" />}
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, -1),
                              }))
                            }
                          >
                            Move Up
                          </Button>
                          <Button
                            size="small"
                            disabled={idx === data.experience.length - 1}
                            startIcon={<ArrowDownwardOutlinedIcon fontSize="small" />}
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                experience: moveItem(prev.experience, idx, 1),
                              }))
                            }
                          >
                            Move Down
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                            onClick={() =>
                              setData((prev) => ({
                                ...prev,
                                experience: prev.experience.filter((_, i) => i !== idx),
                              }))
                            }
                          >
                            Delete
                          </Button>
                        </Box>

                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                            gap: 2,
                          }}
                        >
                          <TextField
                            label="Company / Client"
                            value={job.company}
                            onChange={(e) => updateExperience(idx, { company: e.target.value })}
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="Role"
                            value={job.role}
                            onChange={(e) => updateExperience(idx, { role: e.target.value })}
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="Period"
                            value={job.period}
                            onChange={(e) => updateExperience(idx, { period: e.target.value })}
                            size="small"
                            fullWidth
                          />
                          <TextField
                            label="Project Name"
                            value={job.project}
                            onChange={(e) => updateExperience(idx, { project: e.target.value })}
                            size="small"
                            fullWidth
                          />
                        </Box>

                        <TextField
                          label="Live Website URL (optional)"
                          placeholder="https://example.com"
                          value={job.url ?? ''}
                          onChange={(e) => updateExperience(idx, { url: e.target.value })}
                          size="small"
                          fullWidth
                        />

                        <TextField
                          label="Summary"
                          value={job.summary}
                          onChange={(e) => updateExperience(idx, { summary: e.target.value })}
                          multiline
                          minRows={2}
                          size="small"
                          fullWidth
                        />

                        <TextField
                          label="Highlights (one bullet per line)"
                          value={job.highlights.join('\n')}
                          onChange={(e) =>
                            updateExperience(idx, {
                              highlights: e.target.value
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean),
                            })
                          }
                          multiline
                          minRows={4}
                          size="small"
                          fullWidth
                        />

                        <TextField
                          label="Tech Stack (comma-separated)"
                          value={job.stack.join(', ')}
                          onChange={(e) =>
                            updateExperience(idx, { stack: parseCsv(e.target.value) })
                          }
                          size="small"
                          fullWidth
                        />

                        <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                          {job.stack.map((tech, tIdx) => (
                            <Chip key={`${tech}-${tIdx}`} label={tech} size="small" />
                          ))}
                        </Stack>
                      </Stack>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Stack>
            </Box>
          )}

          {/* TAB 4: SKILLS & STACK */}
          {tab === 'skills' && (
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2,
                  mb: 2.5,
                }}
              >
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {['all', ...SKILL_CATEGORIES].map((cat) => (
                    <Chip
                      key={cat}
                      label={cat}
                      size="small"
                      clickable
                      color={skillFilter === cat ? 'primary' : 'default'}
                      variant={skillFilter === cat ? 'filled' : 'outlined'}
                      onClick={() => setSkillFilter(cat)}
                      sx={{ textTransform: 'capitalize' }}
                    />
                  ))}
                </Stack>

                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddOutlinedIcon />}
                  onClick={addSkill}
                >
                  Add Skill
                </Button>
              </Box>

              <Stack spacing={1.5}>
                {data.skillsTable.map((row, idx) => {
                  if (skillFilter !== 'all' && row.category !== skillFilter) {
                    return null;
                  }
                  return (
                    <Box
                      key={`${row.name}-${idx}`}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: '1px solid rgba(145, 158, 171, 0.2)',
                        bgcolor: '#FAFBFC',
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: '1fr',
                          md: '2fr 1.6fr 1fr 1fr 1.2fr auto',
                        },
                        gap: 1.5,
                        alignItems: 'center',
                      }}
                    >
                      <TextField
                        label="Technology"
                        value={row.name}
                        onChange={(e) => updateSkill(idx, { name: e.target.value })}
                        size="small"
                        fullWidth
                      />
                      <TextField
                        select
                        label="Category"
                        value={row.category}
                        onChange={(e) => updateSkill(idx, { category: e.target.value })}
                        size="small"
                        fullWidth
                      >
                        {SKILL_CATEGORIES.map((cat) => (
                          <MenuItem key={cat} value={cat}>
                            {cat}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        select
                        label="Proficiency"
                        value={row.proficiency}
                        onChange={(e) =>
                          updateSkill(idx, { proficiency: Number(e.target.value) })
                        }
                        size="small"
                        fullWidth
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <MenuItem key={n} value={n}>
                            {n} / 5
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        label="Years"
                        placeholder="e.g. 2 yrs"
                        value={row.years ?? ''}
                        onChange={(e) =>
                          updateSkill(idx, {
                            years: e.target.value.trim() ? e.target.value : null,
                          })
                        }
                        size="small"
                        fullWidth
                      />
                      <TextField
                        label="Last Used"
                        placeholder="e.g. Nov 2026"
                        value={row.lastUsed ?? ''}
                        onChange={(e) =>
                          updateSkill(idx, {
                            lastUsed: e.target.value.trim() ? e.target.value : null,
                          })
                        }
                        size="small"
                        fullWidth
                      />
                      <IconButton
                        size="small"
                        color="error"
                        aria-label="Delete skill"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            skillsTable: prev.skillsTable.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}

          {/* TAB 5: EDUCATION */}
          {tab === 'education' && (
            <Stack spacing={2.5} sx={{ maxWidth: 680 }}>
              <TextField
                label="School / University"
                value={data.education.school}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    education: { ...prev.education, school: e.target.value },
                  }))
                }
                fullWidth
              />
              <TextField
                label="Degree"
                value={data.education.degree}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    education: { ...prev.education, degree: e.target.value },
                  }))
                }
                fullWidth
              />
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' },
                  gap: 2.5,
                }}
              >
                <TextField
                  label="Location"
                  value={data.education.location}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      education: { ...prev.education, location: e.target.value },
                    }))
                  }
                  fullWidth
                />
                <TextField
                  label="Graduation Year"
                  value={data.education.year}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      education: { ...prev.education, year: e.target.value },
                    }))
                  }
                  fullWidth
                />
              </Box>
            </Stack>
          )}

          {/* TAB 6: CONTACT CTA */}
          {tab === 'contact' && (
            <Stack spacing={2.5} sx={{ maxWidth: 680 }}>
              <TextField
                label="Section Heading"
                value={data.contact.heading}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, heading: e.target.value },
                  }))
                }
                fullWidth
              />
              <TextField
                label="Description"
                value={data.contact.description}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, description: e.target.value },
                  }))
                }
                multiline
                minRows={4}
                fullWidth
              />
              <Divider />
              <Typography variant="caption" color="text.secondary">
                The contact email button automatically uses the Email value from the Hero &amp;
                Profile tab.
              </Typography>
            </Stack>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={feedback.open}
        autoHideDuration={4500}
        onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={feedback.severity}
          variant="filled"
          onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
        >
          {feedback.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
