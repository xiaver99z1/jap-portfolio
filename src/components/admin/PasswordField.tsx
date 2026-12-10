'use client';

import * as React from 'react';
import { TextField, InputAdornment, IconButton, type TextFieldProps } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';

type PasswordFieldProps = Omit<TextFieldProps, 'type'>;

export default function PasswordField({ label = 'Password', slotProps, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false);

  return (
    <TextField
      {...props}
      label={label}
      type={visible ? 'text' : 'password'}
      slotProps={{
        ...slotProps,
        input: {
          ...(typeof slotProps?.input === 'object' ? slotProps.input : undefined),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={`${visible ? 'Hide' : 'Show'} ${String(label).toLowerCase()}`}
                onClick={() => setVisible((prev) => !prev)}
                edge="end"
              >
                {visible ? (
                  <VisibilityOffOutlinedIcon fontSize="small" />
                ) : (
                  <VisibilityOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
