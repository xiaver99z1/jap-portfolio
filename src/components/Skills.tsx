'use client';

import { Fragment } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { skillsTable as defaultSkillsTable, type SkillRow } from '@/data/resume';

const categoryOrder = ['frontend', 'backend', 'database', 'cloud & devops', 'integrations', 'tooling'];

function ProficiencyDots({ value }: { value: number }) {
  return (
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Box
          key={i}
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: i <= value ? 'primary.main' : 'transparent',
            border: '1px solid',
            borderColor: i <= value ? 'primary.main' : 'divider',
          }}
        />
      ))}
    </Box>
  );
}

export default function Skills({
  skillsTable = defaultSkillsTable,
}: {
  skillsTable?: SkillRow[];
}) {
  return (
    <Box
      component="section"
      id="skills"
      sx={{
        py: { xs: 6, md: 8 },
        borderTop: '1px solid',
        borderColor: 'divider',
        scrollMarginTop: '76px',
      }}
    >
      <Typography
        sx={{ fontFamily: 'var(--font-mono)', color: 'secondary.main', fontSize: '0.85rem', mb: 1 }}
      >
        {'> cat package.json | jq .dependencies'}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.2rem' }, mb: 1 }}>
        Skills &amp; Stack
      </Typography>
      <Typography
        sx={{
          color: 'text.secondary',
          fontSize: '0.85rem',
          textAlign: 'justify',
          mb: 4,
          maxWidth: 620,
        }}
      >
        Years of experience and last-used dates are computed from actual role history, not
        estimated. Techs without a dated role in my history are shown with a baseline rating.
      </Typography>

      <TableContainer sx={{ border: '1px solid', borderColor: 'divider' }}>
        <Table size="small" sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'text.secondary', borderColor: 'divider' }}>
                Technology
              </TableCell>
              <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'text.secondary', borderColor: 'divider' }}>
                Proficiency
              </TableCell>
              <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'text.secondary', borderColor: 'divider' }}>
                Years of Exp.
              </TableCell>
              <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'text.secondary', borderColor: 'divider' }}>
                Last Used
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categoryOrder.map((category) => {
              const rows: SkillRow[] = skillsTable.filter((s) => s.category === category);
              if (rows.length === 0) return null;
              return (
                <Fragment key={category}>
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      sx={{
                        bgcolor: 'background.paper',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.72rem',
                        color: 'secondary.main',
                        borderColor: 'divider',
                        py: 0.75,
                      }}
                    >
                      {`// ${category}`}
                    </TableCell>
                  </TableRow>
                  {rows.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell sx={{ borderColor: 'divider', fontWeight: 500 }}>{row.name}</TableCell>
                      <TableCell sx={{ borderColor: 'divider' }}>
                        <ProficiencyDots value={row.proficiency} />
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.82rem',
                          color: row.years ? 'text.primary' : 'text.secondary',
                        }}
                      >
                        {row.years ?? '—'}
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.82rem',
                          color: row.lastUsed ? 'text.primary' : 'text.secondary',
                        }}
                      >
                        {row.lastUsed ?? '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
