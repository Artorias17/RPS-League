import { SvgIcon, type SvgIconProps } from "@mui/material";

export default function LiveIcon({ ...props }: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        version="1.1"
        width="512"
        height="512"
        x="0"
        y="0"
        viewBox="0 0 128 128"
        xmlSpace="preserve"
        className="">
        <g>
          <path
            fill="#fb4a59"
            d="M6.5 44.096h115v39.808H6.5z"
            opacity="1"
            data-original="#fb4a59"></path>
          <g fill="#f2f2f2">
            <path
              d="M58.131 71.343v3.648H42.868V53.009h3.968v18.334zM61.428 53.009H65.4v21.982h-3.972zM91.186 53.009 82 74.991h-4.445l-9.184-21.982h4.416l6.976 16.671 6.976-16.671zM98.1 56.657v5.312h11.359v3.647H98.1v5.728h12.543v3.648H94.1V53.009h16.543v3.648z"
              fill="#f2f2f2"
              opacity="1"
              data-original="#f2f2f2"></path>
            <circle
              cx="24.192"
              cy="64"
              r="6"
              fill="#f2f2f2"
              opacity="1"
              data-original="#f2f2f2"></circle>
          </g>
        </g>
      </svg>
    </SvgIcon>
  );
}
