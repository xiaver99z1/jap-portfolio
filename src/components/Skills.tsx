'use client';

import { Fragment, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import PortfolioSection from './PortfolioSection';
import { SKILL_CATEGORIES } from '@/lib/constants';
import { skillsTable as defaultSkillsTable, type SkillRow } from '@/data/resume';

const HEADER_CELL_SX = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  color: 'text.secondary',
  borderColor: 'divider',
} as const;

const DOTS = [1, 2, 3, 4, 5] as const;

function ProficiencyDots({ value }: { value: number }) {
  return (
    <Box sx={{ display: 'flex', gap: 0.5 }} aria-label={`Proficiency ${value} out of 5`}>
      {DOTS.map((i) => (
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
  const grouped = useMemo(() => {
    const map = new Map<string, SkillRow[]>();
    for (const row of skillsTable) {
      const list = map.get(row.category);
      if (list) list.push(row);
      else map.set(row.category, [row]);
    }
    return SKILL_CATEGORIES.map((category) => ({
      category,
      rows: map.get(category) ?? [],
    })).filter((group) => group.rows.length > 0);
  }, [skillsTable]);

  return (
    <PortfolioSection
      id="skills"
      prompt="> cat package.json | jq .dependencies"
      title="Skills & Stack"
      subtitle="Years of experience and last-used dates are computed from actual role history, not estimated. Techs without a dated role in my history are shown with a baseline rating."
      subtitleMaxWidth={620}
      borderTop
    >
      <TableContainer sx={{ border: '1px solid', borderColor: 'divider' }}>
        <Table size="small" sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={HEADER_CELL_SX}>Technology</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Proficiency</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Years of Exp.</TableCell>
              <TableCell sx={HEADER_CELL_SX}>Last Used</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {grouped.map(({ category, rows }) => (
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
                    <TableCell sx={{ borderColor: 'divider', fontWeight: 500 }}>
                      {row.name}
                    </TableCell>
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
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </PortfolioSection>
  );
}
